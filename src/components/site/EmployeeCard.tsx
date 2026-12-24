import { useEffect, useRef, useState } from "react";
import { Check, Clock, Copy, Github, Send } from "lucide-react";
import type { Employee } from "@/lib/employees";

type EmployeeCardProps = {
  employee: Employee;
};

const LEVEL_CLASS: Record<Employee["level"], string> = {
  Стажёр: "is-intern",
  Junior: "is-junior",
  Middle: "is-middle",
  Lead: "is-lead",
};

async function copyToClipboard(value: string) {
  if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(value);
      return;
    } catch {
      // Continue with the DOM fallback for browsers that deny Clipboard API access.
    }
  }

  const input = document.createElement("textarea");
  input.value = value;
  input.style.position = "fixed";
  input.style.opacity = "0";
  document.body.appendChild(input);
  input.select();
  const copied = document.execCommand("copy");
  input.remove();
  if (!copied) throw new Error("Clipboard copy failed");
}

export function EmployeeCard({ employee }: EmployeeCardProps) {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const resetTimer = useRef<number | undefined>(undefined);
  const telegramHref = employee.telegram
    ? employee.telegram.startsWith("https://t.me/")
      ? employee.telegram
      : `https://t.me/${employee.telegram.replace(/^@/, "")}`
    : null;

  useEffect(
    () => () => {
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    },
    [],
  );

  useEffect(() => setImageFailed(false), [employee.image_url]);

  const handleDiscordCopy = async () => {
    setCopyFailed(false);
    try {
      if (!employee.discord) return;
      await copyToClipboard(employee.discord);
      setCopied(true);
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
      resetTimer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
      setCopyFailed(true);
    }
  };

  return (
    <article className="employee-card">
      {employee.image_url ? (
        <div className={`employee-card__media${imageFailed ? " is-failed" : ""}`}>
          {imageFailed ? (
            <span>Фото недоступно</span>
          ) : (
            <img
              src={employee.image_url}
              alt={`Фото сотрудника ${employee.name}`}
              loading="lazy"
              onError={() => setImageFailed(true)}
            />
          )}
        </div>
      ) : null}

      <div className="employee-card__identity">
        <h2>{employee.name}</h2>
        <span className={`employee-level ${LEVEL_CLASS[employee.level]}`}>{employee.level}</span>
        {employee.username ? <small>@{employee.username.replace(/^@/, "")}</small> : null}
        <p>{employee.role}</p>
      </div>

      {employee.bio ? <p className="employee-card__bio">{employee.bio}</p> : null}

      {employee.timezone ? (
        <p className="employee-timezone">
          <Clock aria-hidden="true" />
          {employee.timezone}
        </p>
      ) : null}

      <div className="employee-actions" role="group" aria-label={`Контакты: ${employee.name}`}>
        {telegramHref ? (
          <a className="employee-action" href={telegramHref} target="_blank" rel="noreferrer">
            <Send aria-hidden="true" />
            Telegram
          </a>
        ) : null}
        {employee.discord ? (
          <button className="employee-action" type="button" onClick={handleDiscordCopy}>
            {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
            <span aria-live="polite">
              Discord{" "}
              <span className="employee-action__state">
                {copied ? "Скопировано ✓" : copyFailed ? "Не удалось скопировать" : "Скопировать"}
              </span>
            </span>
          </button>
        ) : null}
        {employee.github_url ? (
          <a
            className="employee-action"
            href={employee.github_url}
            target="_blank"
            rel="noreferrer"
          >
            <Github aria-hidden="true" />
            GitHub
          </a>
        ) : null}
      </div>
    </article>
  );
}
