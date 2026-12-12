// Small line icons drawn with SVG paths, so no icon package is needed.
const paths = {
  ticket: 'M4 6h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4z M14 7v2 M14 11v2 M14 15v2',
  clock: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M12 7v5l3 2',
  window: 'M4 4h16v16H4z M4 10h16 M9 15h6',
  list: 'M9 6h11 M9 12h11 M9 18h11 M4 6h1 M4 12h1 M4 18h1',
  tag: 'M4 4h7l9 9l-7 7l-9-9z M8 8h.01',
  people: 'M9 11a3.5 3.5 0 1 0 0-7a3.5 3.5 0 1 0 0 7z M3 20c0-4 2.5-6 6-6s6 2 6 6 M16 5a3 3 0 0 1 0 6 M18 14c2 .8 3 2.8 3 6',
  chart: 'M4 20h16 M7 20v-7 M12 20V5 M17 20v-10',
  check: 'M5 12l5 5l9-10',
  hourglass: 'M6 4h12 M6 20h12 M7 4v3a5 5 0 0 0 2 4l3 1l3-1a5 5 0 0 0 2-4V4 M7 20v-3a5 5 0 0 1 2-4l3-1l3 1a5 5 0 0 1 2 4v3',
  calendar: 'M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z M4 10h16 M8 3v4 M16 3v4',
  chevron: 'M6 9l6 6l6-6',
  close: 'M6 6l12 12 M18 6l-12 12',
  pause: 'M9 6v12 M15 6v12',
  search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14z M16 16l4 4',
  menu: 'M4 6h16 M4 12h16 M4 18h16',
  user: 'M12 12a4 4 0 1 0 0-8a4 4 0 1 0 0 8z M4 21c0-4.5 3.5-7 8-7s8 2.5 8 7',
  download: 'M12 4v11 M7 11l5 5l5-5 M5 20h14',
  eye: 'M2 12s4-7 10-7s10 7 10 7s-4 7-10 7s-10-7-10-7z M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z',
  eyeOff: 'M3 3l18 18 M10.6 6.2A9.6 9.6 0 0 1 12 6c6 0 10 6 10 6a17 17 0 0 1-3.2 3.7 M6.5 7.6A16.5 16.5 0 0 0 2 12s4 6 10 6c1.5 0 2.9-.4 4.1-.9 M9.9 9.9a3 3 0 0 0 4.2 4.2',
  plus: 'M12 5v14 M5 12h14',
  edit: 'M4 20h4L19 9l-4-4L4 16v4z M13.5 6.5l4 4',
  filter: 'M4 5h16l-6 7v6l-4 2v-8L4 5z',
  trash: 'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13 M10 11v6 M14 11v6',
  skip: 'M5 5l9 7-9 7V5z M19 5v14',
  logout: 'M10 4H5v16h5 M15 8l4 4l-4 4 M19 12H9',
};

export default function Icon({ name }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
