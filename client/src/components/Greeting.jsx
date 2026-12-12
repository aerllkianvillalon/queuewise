// The "Hi, name" strip at the top of the student, staff and admin pages.
// children is the line under the greeting. aside is optional content on the right.
export default function Greeting({ name, children, aside }) {
  return (
    <section className="st-intro" aria-label="Welcome">
      <div>
        <h2>Hi, {name.split(' ')[0]}</h2>
        <p>{children}</p>
      </div>
      {aside}
    </section>
  );
}
