export default function Sidebar({ popular }) {
  return (
    <aside>
      <h3 className="mb-6 text-lg font-serif font-semibold">
        Popular this month
      </h3>

      <ul className="space-y-5 text-sm">
        {popular.map((item, index) => (
          <li
            key={index}
            className="leading-snug cursor-pointer hover:underline"
          >
            {item}
          </li>
        ))}
      </ul>
    </aside>
  );
}
