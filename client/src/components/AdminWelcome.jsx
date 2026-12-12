import { useAuth } from '../context/AuthContext.jsx';
import Greeting from './Greeting.jsx';

export default function AdminWelcome() {
  const { user } = useAuth();
  return (
    <Greeting name={user.full_name}>
      Manage counters, services and user accounts here. Check History and Reports to see how the queue is doing.
    </Greeting>
  );
}
