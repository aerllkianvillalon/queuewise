// The teal panel shared by the Log in and Register pages.
export default function AuthIntro() {
  return (
    <section className="login-intro">
      <div className="brand"><span aria-hidden="true">Q</span>QueueWise</div>
      <h2>Get your number. See when it's your turn.</h2>
      <p>Queue for campus services without standing in line.</p>
      <ol className="ticket-art">
        <li>Take a number</li><li>Watch your place</li>
        <li>Check your wait</li><li>Go when called</li>
      </ol>
    </section>
  );
}
