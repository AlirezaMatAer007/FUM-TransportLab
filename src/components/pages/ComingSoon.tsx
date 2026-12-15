interface ComingSoonProps {
  title: string;
  text: string;
}

export default function ComingSoon({ title, text }: ComingSoonProps) {
  return (
    <section className="card placeholder" aria-labelledby="coming-soon-title">
      <h2 id="coming-soon-title" className="card__title">
        {title}
      </h2>
      <p className="card__description">{text}</p>
    </section>
  );
}