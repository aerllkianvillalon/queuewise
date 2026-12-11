// The teal panel shared by the Log in and Register pages.
const STEPS = [
  ['Take a number', 'Pick a service and get your ticket.'],
  ['Watch your place', 'See how many people are ahead of you.'],
  ['Check your wait', 'The estimate comes from real service times.'],
  ['Go when called', 'Head to the counter when your number is up.'],
];

export default function AuthIntro() {
  return (
    <section className="login-intro">
      <div className="brand"><span aria-hidden="true">Q</span>QueueWise</div>
      <h2>Get your number. See when it's your turn.</h2>
      <p>Queue for campus services without standing in line.</p>
      <ol className="steps">
        {STEPS.map(([title, text], i) => (
          <li key={title}>
            <span className="step-no" aria-hidden="true">{i + 1}</span>
            <div><strong>{title}</strong><small>{text}</small></div>
          </li>
        ))}
      </ol>
    </section>
  );
}
