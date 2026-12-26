import { OPTION_KEYS } from "@/lib/mock/assessments";
import { cn } from "@/lib/utils";

/** The filled-in answers as keyed options in A-D order, shaped like an exam question's options. Blank fields are dropped. */
export function toOptions(answers: string[]) {
  return answers.flatMap((label, index) => (label.trim() ? [{ key: OPTION_KEYS[index], label: label.trim() }] : []));
}

interface AnswerFieldsProps {
  /** Radio group name. Must be unique within the form. */
  name: string;
  answers: string[];
  correctIndex: number;
  onAnswerChange: (index: number, value: string) => void;
  onCorrectChange: (index: number) => void;
  error?: string;
}

/** Four answer inputs with a radio to mark the correct one. Shared by the quiz builder and the question bank. */
export function AnswerFields({
  name,
  answers,
  correctIndex,
  onAnswerChange,
  onCorrectChange,
  error,
}: AnswerFieldsProps) {
  return (
    <fieldset className="space-y-2.5">
      <legend className="field-label">Answers (select the correct one)</legend>
      {answers.map((answer, index) => {
        const label = OPTION_KEYS[index];
        return (
          <div key={label} className="flex items-center gap-3">
            <input
              type="radio"
              name={name}
              checked={correctIndex === index}
              onChange={() => onCorrectChange(index)}
              className="h-4 w-4 accent-brand"
              aria-label={`Mark option ${label} as correct`}
            />
            <input
              type="text"
              value={answer}
              placeholder={`Option ${label}`}
              aria-label={`Option ${label}`}
              onChange={(event) => onAnswerChange(index, event.target.value)}
              className={cn("field-input", correctIndex === index && "border-brand/50")}
            />
          </div>
        );
      })}
      {error && (
        <p role="alert" className="text-xs text-claySoft">
          {error}
        </p>
      )}
    </fieldset>
  );
}
