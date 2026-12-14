import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';
import styles from './Input.module.css';

interface BaseFieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
}

type TextInputProps = BaseFieldProps & Omit<InputHTMLAttributes<HTMLInputElement>, 'id'>;

export function TextInput({ id, label, hint, error, className, ...rest }: TextInputProps) {
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className={`${styles.control} ${className ?? ''}`}
        aria-invalid={Boolean(error)}
        {...rest}
      />
      {error ? (
        <span className={styles.errorText} role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className={styles.hint}>{hint}</span>
      ) : null}
    </div>
  );
}

type TextAreaInputProps = BaseFieldProps & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'>;

export function TextAreaInput({ id, label, hint, error, className, ...rest }: TextAreaInputProps) {
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <textarea
        id={id}
        className={`${styles.control} ${styles.textarea} ${className ?? ''}`}
        aria-invalid={Boolean(error)}
        {...rest}
      />
      {error ? (
        <span className={styles.errorText} role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className={styles.hint}>{hint}</span>
      ) : null}
    </div>
  );
}
