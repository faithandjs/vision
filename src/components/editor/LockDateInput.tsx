import { firstLockDay, lastLockDay } from "@/lib/years";

/** Date picker limited to the days left in the board year's first quarter. */
export default function LockDateInput({
  id,
  year,
  today,
  value,
  invalid,
  onChange,
}: {
  id: string;
  year: number;
  today: string;
  value: string;
  invalid?: boolean;
  onChange: (date: string) => void;
}) {
  const first = firstLockDay(year);
  return (
    <input
      id={id}
      type="date"
      value={value}
      min={today > first ? today : first}
      max={lastLockDay(year)}
      onChange={(e) => onChange(e.target.value)}
      aria-invalid={invalid}
      className="input w-auto"
    />
  );
}
