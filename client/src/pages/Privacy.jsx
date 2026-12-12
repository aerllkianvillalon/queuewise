import DocPage from '../components/DocPage.jsx';

export default function Privacy() {
  return (
    <DocPage eyebrow="Privacy" title="Privacy notice"
      lead="What QueueWise stores about you, who can see it, and what it does not collect.">
      <section>
        <h2>What we store</h2>
        <p>When you register, we store:</p>
        <ul>
          <li>Your full name, student number, course and section.</li>
          <li>Your username and a securely hashed password. We never store your plain password.</li>
        </ul>
        <p>When you use the queue, we store your queue entries: the number, counter, service, status and the times it was taken, called and finished.</p>
      </section>
      <section>
        <h2>What we do not collect</h2>
        <ul>
          <li>Home addresses or phone numbers.</li>
          <li>Government ID numbers.</li>
          <li>Your location. QueueWise does not track where you are.</li>
        </ul>
      </section>
      <section>
        <h2>Who can see your data</h2>
        <ul>
          <li>You can see your own number and status.</li>
          <li>Staff see the line for their counter, including the names of the students in it.</li>
          <li>Administrators can edit student and staff account details, block accounts and set a new password.</li>
          <li>Staff and administrators can see queue history, which includes student name, student number, course and section.</li>
        </ul>
      </section>
      <section>
        <h2>Signing in</h2>
        <p>
          Your session lasts 8 hours, then you sign in again. Student numbers are not checked against
          the school's records, so use your real one. If you forget your password, ask an
          administrator to set a new one.
        </p>
      </section>
      <section>
        <h2>Deleting your data</h2>
        <p>
          QueueWise does not have a self-service delete yet. To have your account and queue history
          removed, ask an administrator.
        </p>
      </section>
    </DocPage>
  );
}
