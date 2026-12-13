export function createLectureDirectory(react, subject, lectures, onSelect) {
  const element = react.createElement;
  const sectionStyle = {
    width: 'min(calc(100% - 32px), 1280px)',
    margin: '0 auto',
    padding: 'clamp(28px, 5vw, 56px) 0 112px',
    color: '#fff',
  };
  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 270px), 1fr))',
    gap: '16px',
  };
  const cardStyle = {
    display: 'flex',
    minWidth: 0,
    minHeight: '190px',
    flexDirection: 'column',
    padding: '20px',
    border: '1px solid rgba(201, 162, 75, 0.32)',
    borderRadius: '16px',
    background: 'linear-gradient(145deg, #122B6B 0%, #0D2052 100%)',
    color: '#fff',
    textDecoration: 'none',
  };

  return element('section', {
    style: sectionStyle,
    'data-subject-lecture-directory': subject,
    'aria-labelledby': 'subject-lecture-directory-title',
  },
  element('div', { style: { marginBottom: '28px' } },
    element('p', {
      style: { margin: '0 0 8px', color: '#E5C16C', fontSize: '12px', fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase' },
    }, '5th-year curriculum · Lecture directory'),
    element('h1', {
      id: 'subject-lecture-directory-title',
      style: { margin: 0, color: '#fff', fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 700, lineHeight: 1.15 },
    }, subject),
    element('p', {
      style: { maxWidth: '720px', margin: '12px 0 0', color: '#D6E0F5', fontSize: '15px', lineHeight: 1.6 },
    }, `Choose one of ${lectures.length} lectures to open its clinical learning materials.`),
  ),
  element('div', { style: gridStyle }, lectures.map((lecture, index) => {
    const number = lecture.number ?? index + 1;
    const accessibleBadge = lecture.badge?.replace(/^LECTURE\s+/i, 'Lecture ') ?? `Lecture ${String(number).padStart(2, '0')}`;
    const summary = lecture.unavailable
      ? 'This curriculum position is reserved, but its source lesson is unavailable. No lesson content has been invented.'
      : lecture.summary || 'Review focused clinical concepts, guided learning activities, and knowledge checks.';
    return element('a', {
      key: lecture.id ?? number,
      href: lecture.href ?? `#lecture-${number}`,
      onClick: event => {
        event.preventDefault();
        onSelect(lecture);
      },
      style: cardStyle,
      'data-subject-lecture-card': '',
      'data-lecture-number': String(number),
      'aria-label': `${accessibleBadge}: ${lecture.title}${lecture.unavailable ? ', Module In Preparation' : ''}`,
    },
    element('span', {
      style: { color: '#C9A24B', fontSize: '12px', fontWeight: 700, letterSpacing: '.08em' },
      'data-lecture-badge': '',
    }, lecture.badge ?? `LECTURE ${String(number).padStart(2, '0')}`),
    element('h2', {
      style: { margin: '10px 0 0', color: '#fff', fontSize: '18px', fontWeight: 700, lineHeight: 1.35 },
      'data-lecture-title': '',
    }, lecture.title),
    element('p', {
      style: { margin: '10px 0 18px', color: '#CBD5E1', fontSize: '14px', lineHeight: 1.5 },
      'data-lecture-summary': '',
    }, summary),
    element('span', {
      style: { marginTop: 'auto', color: '#E5C16C', fontSize: '13px', fontWeight: 700 },
      'data-lecture-open': '',
    }, lecture.unavailable ? 'Module In Preparation' : 'Open lecture →'));
  })),
  );
}