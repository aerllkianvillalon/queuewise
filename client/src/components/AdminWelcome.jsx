import { useAuth } from '../context/AuthContext.jsx';
import Greeting from './Greeting.jsx';

export default function AdminWelcome() {
  const { user } = useAuth();
  return (
    <Greeting name={user.full_name}>
      Manage counters, services and accounts from the menu.
    </Greeting>
  );
}
