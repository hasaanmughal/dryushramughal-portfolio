export function ProfessionalSummary({ text }: { text: string }) {
  return text
    .split(
      /(PPSC-appointed Dental Surgeon \(BS-17\)|specialization in Prosthodontics)/gi,
    )
    .map((part, index) =>
      index % 2 ? <strong key={index}>{part}</strong> : part,
    );
}
