import DocPage from '../components/DocPage.jsx';

export default function About() {
  return (
    <DocPage eyebrow="About" title="A simpler way to skip the line"
      lead="A free campus queue manager for school service counters, built by a student group as a class project.">
      <section>
        <h2>What it does</h2>
        <p>
          Students take a number for a service and see their position in line and how long they are
          likely to wait. Staff call, serve and skip numbers at their counter. Administrators set up
          the counters, services and staff accounts, and look back at history and reports.
        </p>
      </section>
      <section>
        <h2>For students</h2>
        <ul>
          <li>Take a number for any open counter and service, without standing in line.</li>
          <li>See how many people are ahead of you and your estimated wait. The page refreshes by itself every few seconds.</li>
          <li>Cancel your number from My status if you can no longer wait.</li>
          <li>Hold one number at a time, so the line stays fair.</li>
        </ul>
      </section>
      <section>
        <h2>For staff and administrators</h2>
        <ul>
          <li>Staff see the line for their counter, call the next number, mark it served or skip it.</li>
          <li>Administrators manage counters, service types and staff accounts.</li>
          <li>History can be filtered and exported, and reports show charts of how busy each counter was.</li>
        </ul>
      </section>
      <section>
        <h2>How the wait is estimated</h2>
        <p>
          QueueWise averages how long recently served numbers took at a counter, then multiplies that by
          the number of people ahead of you. When a counter has no history yet, it says so instead of
          guessing.
        </p>
      </section>
      <section>
        <h2>A close estimate, not a promise</h2>
        <p>
          Lines move at different speeds, so your wait can be shorter or longer than estimated. If you
          miss your turn, staff may skip your number, and numbers left unfinished from an earlier day are
          closed automatically. For anything important, confirm with the staff at the counter.
        </p>
      </section>
    </DocPage>
  );
}
