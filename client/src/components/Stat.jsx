import CountUp from './CountUp.jsx';
import Icon from './Icon.jsx';

export default function Stat({ label, value, icon }) {
  return (
    <div className="stat">
      {icon && <span className="stat-icon"><Icon name={icon} /></span>}
      <div>
        <span className="stat-label">{label}</span>
        <strong><CountUp value={value} /></strong>
      </div>
    </div>
  );
}
