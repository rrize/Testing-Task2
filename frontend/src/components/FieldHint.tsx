
export function EmailHint({ value }: { value: string }) {
  const ok = /^[\w-.]+@([\w-]+\.)+[\w-]{2,}$/.test(value);
  if (!value) return <p className="help">Use a valid email like name@example.com</p>;
  return ok ? <p className="ok">Looks good</p> : <p className="error">Invalid email format</p>;
}

export function PasswordHint({ value }: { value: string }) {
  const lengthOk = value.length >= 8;
  const varietyOk = /[A-Za-z]/.test(value) && /[0-9!@#$%^&*]/.test(value);
  if (!value) return (
    <p className="help">Password must be at least 8 characters and include letters plus numbers or symbols</p>
  );
  if (lengthOk && varietyOk) return <p className="ok">Strong enough</p>;
  return <p className="error">Add more characters and include letters plus numbers/symbols</p>;
}


