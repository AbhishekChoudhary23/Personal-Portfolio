import React, { useRef, useState } from "react";
import styled from "styled-components";
import emailjs from "@emailjs/browser";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowOutward } from "@mui/icons-material";
import { Bio } from "../data";
import Logo from "./Logo";
import { Container, EASE } from "./primitives";

const Root = styled.section`
  position: relative;
  padding: 160px 0 0;
  overflow: clip;

  @media (max-width: 768px) {
    padding-top: 104px;
  }
`;

const Huge = styled(motion.h2)`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: clamp(36px, 5.8vw, 86px);
  font-weight: 800;
  line-height: 0.88;
  letter-spacing: -0.055em;
  color: ${({ theme }) => theme.text};

  em {
    font-style: normal;
    color: ${({ theme }) => theme.accent};
  }
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  gap: 64px;
  margin-top: 88px;

  @media (max-width: 899px) {
    grid-template-columns: 1fr;
    gap: 48px;
    margin-top: 56px;
  }
`;

const Mail = styled.a`
  display: inline-block;
  font-size: clamp(18px, 1.6vw, 22px);
  font-weight: 700;
  letter-spacing: -0.02em;
  color: ${({ theme }) => theme.text};
  text-decoration: none;
  overflow-wrap: anywhere;
  background: linear-gradient(currentColor, currentColor) 0 100% / 0 2px no-repeat;
  transition: background-size 0.4s cubic-bezier(0.22, 1, 0.36, 1), color 0.2s ease;

  &:hover {
    color: ${({ theme }) => theme.accent};
    background-size: 100% 2px;
  }
`;

const Note = styled.p`
  margin-top: 16px;
  font-size: 15px;
  line-height: 1.6;
  color: ${({ theme }) => theme.muted};
`;

const Socials = styled.ul`
  list-style: none;
  margin-top: 40px;
  border-top: 1px solid ${({ theme }) => theme.line};

  a {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 16px 0;
    font-size: 15px;
    font-weight: 600;
    color: ${({ theme }) => theme.text};
    text-decoration: none;
    border-bottom: 1px solid ${({ theme }) => theme.line};
    transition: color 0.2s ease, padding 0.3s cubic-bezier(0.22, 1, 0.36, 1);
  }

  a:hover {
    color: ${({ theme }) => theme.accent};
    padding-left: 10px;
  }

  svg {
    font-size: 18px;
  }
`;

const Form = styled.form`
  display: grid;
  gap: 28px;
`;

const Pair = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 28px;

  @media (max-width: 560px) {
    grid-template-columns: 1fr;
  }
`;

const Field = styled.label`
  display: grid;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  color: ${({ theme }) => theme.muted};

  input,
  textarea {
    width: 100%;
    padding: 10px 0 12px;
    font: inherit;
    font-size: 16px;
    font-weight: 400;
    color: ${({ theme }) => theme.text};
    background: transparent;
    border: none;
    border-bottom: 1px solid ${({ theme }) => theme.lineStrong};
    border-radius: 0;
    outline: none;
    transition: border-color 0.2s ease;
  }

  textarea {
    resize: vertical;
    min-height: 110px;
  }

  input::placeholder,
  textarea::placeholder {
    color: ${({ theme }) => theme.dim};
  }

  input:focus,
  textarea:focus {
    border-color: ${({ theme }) => theme.accent};
  }
`;

const Send = styled.button`
  justify-self: start;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 16px 28px;
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  border: none;
  border-radius: ${({ theme }) => theme.radius.pill};
  color: ${({ theme }) => theme.onAccent};
  background: ${({ theme }) => theme.accent};
  cursor: pointer;
  transition: transform 0.2s ease, opacity 0.2s ease;

  &:hover:not(:disabled) {
    transform: translateY(-2px);
  }

  &:active:not(:disabled) {
    transform: scale(0.97);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const Status = styled.p`
  font-size: 15px;
  color: ${({ theme, $error }) => ($error ? theme.ember : theme.ok)};
`;

const Foot = styled.footer`
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  margin-top: 140px;
  padding: 28px 0 36px;
  font-size: 14px;
  color: ${({ theme }) => theme.dim};
  border-top: 1px solid ${({ theme }) => theme.line};

  a {
    color: inherit;
    text-decoration: none;
  }

  a:hover {
    color: ${({ theme }) => theme.text};
  }
`;

const EMAILJS = {
  publicKey: import.meta.env.REACT_APP_EMAILJS_PUBLIC_KEY,
  serviceId: import.meta.env.REACT_APP_EMAILJS_SERVICE_ID,
  templateId: import.meta.env.REACT_APP_EMAILJS_TEMPLATE_ID,
};
const isEmailJsConfigured = Object.values(EMAILJS).every(Boolean);

const SOCIALS = [
  { label: "GitHub", href: Bio.github },
  { label: "LinkedIn", href: Bio.linkedin },
  { label: "LeetCode", href: Bio.leetcode },
  { label: "GeeksforGeeks", href: Bio.gfg },
].filter((s) => s.href);

/**
 * Closing scene: a headline that slides in from the side as the page runs
 * out, the direct email, and the message form (sent with EmailJS).
 */
const Contact = () => {
  const ref = useRef(null);
  const form = useRef(null);
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState(null); // { error: boolean, text: string }

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.2"] });
  const x = useTransform(scrollYProgress, [0, 1], ["18%", "0%"]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSending) return;

    // Never hand off to the visitor's mail client: report the problem instead.
    if (!isEmailJsConfigured) {
      setStatus({
        error: true,
        text: `The contact form is not configured yet. Please email ${Bio.email} directly.`,
      });
      return;
    }

    try {
      setIsSending(true);
      setStatus(null);
      await emailjs.sendForm(EMAILJS.serviceId, EMAILJS.templateId, form.current, {
        publicKey: EMAILJS.publicKey,
      });
      form.current.reset();
      setStatus({ error: false, text: "Message sent. Thank you!" });
    } catch (error) {
      setStatus({
        error: true,
        text: `Failed to send message: ${
          error?.text || error?.message || "Please try again later."
        }`,
      });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Root id="Contact" ref={ref}>
      <Container>
        <Huge style={{ x }}>
          Let's build
          <br />
          something <em>reliable.</em>
        </Huge>

        <Grid>
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: EASE }}
          >
            <Mail href={`mailto:${Bio.email}`}>{Bio.email}</Mail>
            <Note>
              Based in {Bio.location}. {Bio.availability}.
            </Note>
            <Socials>
              {SOCIALS.map((s) => (
                <li key={s.label}>
                  <a href={s.href} target="_blank" rel="noopener noreferrer">
                    {s.label} <ArrowOutward />
                  </a>
                </li>
              ))}
            </Socials>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, delay: 0.1, ease: EASE }}
          >
            <Form ref={form} onSubmit={handleSubmit}>
              <Pair>
                <Field>
                  Name
                  <input type="text" name="from_name" placeholder="Jane Doe" autoComplete="name" required />
                </Field>
                <Field>
                  Email
                  <input
                    type="email"
                    name="from_email"
                    placeholder="jane@company.com"
                    autoComplete="email"
                    required
                  />
                </Field>
              </Pair>
              <Field>
                Subject
                <input type="text" name="subject" placeholder="What is this about?" required />
              </Field>
              <Field>
                Message
                <textarea
                  name="message"
                  placeholder="Tell me a bit about the role or project..."
                  rows={4}
                  required
                />
              </Field>
              <Send type="submit" disabled={isSending}>
                {isSending ? "Sending..." : "Send message"} <ArrowOutward />
              </Send>
              {status && (
                <Status role="status" $error={status.error}>
                  {status.text}
                </Status>
              )}
            </Form>
          </motion.div>
        </Grid>

        <Foot>
          <Logo size={30} />
          <span>
            © {new Date().getFullYear()} {Bio.name}
          </span>
          <a href="#About">Back to top</a>
        </Foot>
      </Container>
    </Root>
  );
};

export default Contact;
