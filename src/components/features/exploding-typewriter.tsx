"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { animate, type AnimationPlaybackControls } from "motion/react";

interface ExplodingTypewriterProps {
  texts: string[];
  className?: string;
  typingSpeed?: "fast" | "normal" | "slow" | number;
  holdDuration?: number;
}

const SPEED_MS = { fast: 34, normal: 52, slow: 82 } as const;

type Char = { ch: string; i: number };
type Word = { chars: Char[]; spaceAfter?: number };
type Sentence = { words: Word[]; spaceAfter?: number };

/**
 * Breaks the text into sentence blocks (each starts on its own line) and
 * unbreakable words, so lines only ever wrap between words or sentences —
 * never mid-word. Char indices stay in reading order so the typing counter
 * and the per-character explode animation keep working.
 */
function buildLayout(text: string): Sentence[] {
  const sentences: Sentence[] = [];
  let sentence: Sentence = { words: [] };
  let word: Word = { chars: [] };
  let prevWasSentenceEnd = false;

  Array.from(text).forEach((ch, i) => {
    if (ch === " ") {
      if (word.chars.length) {
        if (prevWasSentenceEnd) sentence.spaceAfter = i;
        else word.spaceAfter = i;
        sentence.words.push(word);
      }
      word = { chars: [] };
      if (prevWasSentenceEnd && sentence.words.length) {
        sentences.push(sentence);
        sentence = { words: [] };
      }
      prevWasSentenceEnd = false;
      return;
    }
    word.chars.push({ ch, i });
    prevWasSentenceEnd = /[.!?]/.test(ch);
  });

  if (word.chars.length) sentence.words.push(word);
  if (sentence.words.length) sentences.push(sentence);
  return sentences;
}

export function ExplodingTypewriter({
  texts,
  className = "",
  typingSpeed = "normal",
  holdDuration = 760,
}: ExplodingTypewriterProps) {
  const [index, setIndex] = useState(0);
  const [visibleChars, setVisibleChars] = useState(0);
  const [phase, setPhase] = useState<"typing" | "holding" | "exploding">("typing");
  const [isClient, setIsClient] = useState(false);
  const characterRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const animationsRef = useRef<AnimationPlaybackControls[]>([]);

  const currentText = texts[index] ?? texts[0] ?? "";
  const typingInterval = typeof typingSpeed === "number"
    ? Math.max(15, typingSpeed)
    : SPEED_MS[typingSpeed];

  const layout = useMemo(() => buildLayout(currentText), [currentText]);

  useEffect(() => setIsClient(true), []);

  useEffect(() => {
    return () => animationsRef.current.forEach((animation) => animation.stop());
  }, []);

  useEffect(() => {
    if (phase !== "typing") return;
    if (visibleChars >= currentText.length) {
      setPhase("holding");
      return;
    }

    const timer = setTimeout(() => setVisibleChars((count) => count + 1), typingInterval);
    return () => clearTimeout(timer);
  }, [currentText.length, phase, typingInterval, visibleChars]);

  const showNextText = useCallback(() => {
    animationsRef.current = [];
    characterRefs.current = [];
    setIndex((previous) => (previous + 1) % Math.max(texts.length, 1));
    setVisibleChars(0);
    setPhase("typing");
  }, [texts.length]);

  const explodeText = useCallback(() => {
    setPhase("exploding");
    const chars = characterRefs.current.filter(
      (character): character is HTMLSpanElement => character !== null,
    );

    if (chars.length === 0) {
      showNextText();
      return;
    }

    animationsRef.current = chars.map((character, charIndex) => {
      const angle = Math.random() * Math.PI * 2;
      const force = 70 + Math.random() * 125;
      return animate(
        character,
        {
          x: Math.cos(angle) * force,
          y: Math.sin(angle) * force - 24,
          rotateZ: (Math.random() - 0.5) * 440,
          rotateY: (Math.random() - 0.5) * 220,
          scale: 0.25 + Math.random() * 0.45,
          opacity: 0,
          filter: "blur(4px)",
        },
        {
          duration: 0.58,
          delay: charIndex * 0.009,
          ease: [0.18, 0.89, 0.32, 1.18],
        },
      );
    });

    Promise.all(animationsRef.current.map((animation) => animation)).then(showNextText);
  }, [showNextText]);

  useEffect(() => {
    if (phase !== "holding") return;
    const timer = setTimeout(explodeText, holdDuration);
    return () => clearTimeout(timer);
  }, [explodeText, holdDuration, phase]);

  if (!isClient) {
    return <span className={className}>{texts[0]}</span>;
  }

  const typing = phase === "typing";
  const newestChar = visibleChars - 1;

  return (
    <span
      className={`inline-block select-none ${className}`}
      style={{ perspective: 800 }}
      aria-label={currentText}
    >
      <span aria-hidden="true">
        {layout.map((sentence, sentenceIndex) => {
          const visibleWords = sentence.words
            .map((word, wi) => ({ word, wi }))
            .filter(({ word }) => word.chars.some(({ i }) => i < visibleChars));
          if (visibleWords.length === 0) return null;
          return (
            <span key={sentenceIndex} className="block">
              {visibleWords.map(({ word, wi }) => {
                const lastChar = word.chars[word.chars.length - 1];
                const cursorHere =
                  typing &&
                  (lastChar.i === newestChar || word.spaceAfter === newestChar);
                return (
                  <Fragment key={wi}>
                    {wi > 0 && " "}
                    <span className="inline-block whitespace-nowrap">
                      {word.chars
                        .filter(({ i }) => i < visibleChars)
                        .map(({ ch, i }) => (
                          <span
                            key={`${index}-${i}`}
                            ref={(element) => { characterRefs.current[i] = element; }}
                            className="inline-block"
                            style={{
                              whiteSpace: "pre",
                              ...(typing && i === newestChar
                                ? { animation: "hero-character-in 180ms cubic-bezier(.2,.8,.2,1) both" }
                                : {}),
                            }}
                          >
                            {ch}
                          </span>
                        ))}
                      {cursorHere && <span className="hero-typewriter-cursor" />}
                    </span>
                  </Fragment>
                );
              })}
              {typing && sentence.spaceAfter === newestChar && (
                <span className="hero-typewriter-cursor" />
              )}
            </span>
          );
        })}
      </span>
    </span>
  );
}
