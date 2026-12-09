"use client";

import { useState } from "react";
import type { ConversationForEdit } from "@/lib/content-editor";
import {
  parsePastedQuestionList,
  questionsFromClipboard,
} from "@/lib/conversation";
import {
  EditorField,
  EditorSection,
  SaveBar,
  fieldClass,
} from "@/components/teacher/content/editor-ui";
import { saveConversationAction } from "@/app/teacher/content/actions";

export default function ConversationEditor({
  prompt,
}: {
  prompt: ConversationForEdit;
}) {
  const [title, setTitle] = useState(prompt.title);
  const [theme, setTheme] = useState(prompt.theme ?? "");
  const [listText, setListText] = useState(
    prompt.questions.map((row) => row.question).join("\n")
  );
  const questions = parsePastedQuestionList(listText).map((question, index) => ({
    id: index + 1,
    question,
  }));
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const snapshot = JSON.stringify({ title, theme, questions });
  const [baseline, setBaseline] = useState(snapshot);
  const dirty = snapshot !== baseline;

  return (
    <EditorSection title="Conversación">
      <EditorField label="Título">
        <input
          className={fieldClass}
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            setSaved(false);
          }}
        />
      </EditorField>
      <EditorField label="Tema (opcional)">
        <input
          className={fieldClass}
          value={theme}
          onChange={(event) => {
            setTheme(event.target.value);
            setSaved(false);
          }}
        />
      </EditorField>
      <EditorField
        label="Preguntas (mínimo 3)"
        hint="Pega la lista del Doc. Una pregunta por renglón. Los estudiantes las ven numeradas."
      >
        <textarea
          className={`${fieldClass} resize-y`}
          rows={8}
          value={listText}
          onChange={(event) => {
            setListText(event.target.value);
            setSaved(false);
          }}
          onPaste={(event) => {
            const text = event.clipboardData.getData("text/plain");
            const html = event.clipboardData.getData("text/html");
            const pasted = questionsFromClipboard({ html, text });
            const empty = listText.trim() === "";
            if (pasted.length >= 2 || (empty && pasted.length === 1)) {
              event.preventDefault();
              setListText(pasted.join("\n"));
              setSaved(false);
            }
          }}
          placeholder={
            "What is one thing you wanted to accomplish?\nWhat got in the way?\nWhat are you taking into next year?"
          }
        />
      </EditorField>
      {questions.length > 0 ? (
        <ol className="list-decimal space-y-1 pl-6 text-body-main text-text-primary">
          {questions.map((row) => (
            <li key={row.id}>{row.question}</li>
          ))}
        </ol>
      ) : null}
      <SaveBar
        dirty={dirty}
        pending={pending}
        saved={saved}
        error={error}
        onSave={async () => {
          setPending(true);
          setError("");
          const result = await saveConversationAction(prompt.id, {
            title,
            theme,
            questions,
          });
          setPending(false);
          if (!result.ok) {
            setError(result.error);
            return;
          }
          setBaseline(snapshot);
          setSaved(true);
        }}
      />
    </EditorSection>
  );
}
