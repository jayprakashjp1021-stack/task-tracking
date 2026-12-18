export default function SkeletonCard() {
  return (
    <li className="card task skeleton" aria-hidden="true">
      <div className="sk sk-title" /><div className="sk sk-line" /><div className="sk sk-line short" />
      <div className="sk sk-badge" />
    </li>
  );
}
