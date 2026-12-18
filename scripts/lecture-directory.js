export function createLectureDirectory(react, subject, lectures, onSelect) {
  const element = react.createElement;
  const sectionStyle = {
    width: 'min(calc(100% - 32px), 1200px)',
    margin: '0 auto',
    padding: 'clamp(28px, 5vw, 56px) 0 112px',
    color: '#FAF8F3',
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
    border: '1px solid rgba(230, 232, 236, 0.14)',
    borderRadius: '16px',
    background: '#0B1F4D',
    color: '#FAF8F3',
    transition: 'background-color 160ms ease, border-color 160ms ease, transform 160ms ease',
    textDecoration: 'none',
  };

  return element('section', {
    style: sectionStyle,
    'data-subject-lecture-directory': subject,
    'aria-labelledby': 'subject-lecture-directory-title',
  },
  element('div', { style: { marginBottom: '28px' } },
    element('p', {
      style: { margin: '0 0 8px', color: '#C9A24B', fontSize: '12px', fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase' },
    }, subject === 'Crown & Bridge'
      ? '5TH-YEAR CURRICULUM • CROWN & BRIDGE'
      : `5TH-YEAR CURRICULUM • ${subject.toUpperCase()}`),
    element('h1', {
      id: 'subject-lecture-directory-title',
      style: { margin: 0, color: '#FAF8F3', fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 700, lineHeight: 1.15 },
    }, subject),
    element('p', {
      style: { maxWidth: '720px', margin: '12px 0 0', color: '#E6E8EC', fontSize: '15px', lineHeight: 1.6 },
    }, subject === 'Crown & Bridge'
      ? 'All 12 lectures organized for clinical rotations, laboratory workflows, and exam review.'
      : subject === 'Endodontics'
        ? 'All 13 lectures organized for clinical rotations, root canal workflows, and exam review.'
        : subject === 'Prosthodontics'
          ? 'All 23 lectures organized for complete dentures, removable partial dentures, occlusion, implant prosthodontics, and maxillofacial rehabilitation.'
        : subject === 'Oral & Maxillofacial Surgery'
          ? 'All 22 lectures organized for surgical anatomy, maxillofacial trauma, pathology, and exam review.'
        : subject === 'Orthodontics'
          ? 'All 29 lectures organized for craniofacial growth, cephalometrics, biomechanics, and clinical treatment planning.'
      : subject === 'Pediatric Dentistry'
            ? 'All 22 lectures organized for child behavior management, dental trauma, pulp therapy, and preventive care.'
      : subject === 'Periodontics'
          ? 'All 23 lectures organized for periodontal diagnosis, non-surgical and surgical therapy, mucogingival procedures, and implant maintenance.'
        : subject === 'Preventive Dentistry'
          ? 'All 25 lectures organized for caries prevention, fluoride protocols, oral health education, and clinical risk assessment.'
        : `Choose one of ${lectures.length} lectures to open its clinical learning materials.`),
  ),
  element('div', { style: gridStyle }, lectures.map((lecture, index) => {
    const number = lecture.number ?? index + 1;
    const badgeText = lecture.badge?.replace(/\bLECTURE\s+([1-9])(?=\b)/i, (_, digit) => `LECTURE 0${digit}`)
      ?? `LECTURE ${String(number).padStart(2, '0')}`;
    const accessibleBadge = badgeText.replace(/^LECTURE\s+/i, 'Lecture ');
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
      'data-lecture-id': String(lecture.id ?? number),
      'aria-label': `${accessibleBadge}: ${lecture.title}${lecture.unavailable ? ', Module In Preparation' : ''}`,
    },
    element('span', {
      style: { color: '#C9A24B', fontSize: '12px', fontWeight: 700, letterSpacing: '.08em' },
      'data-lecture-badge': '',
    }, badgeText),
    subject === 'Endodontics' ? element('span', {
      style: { display: 'grid', width: '30px', height: '30px', marginLeft: 'auto', placeItems: 'center', border: '1px solid rgba(201, 162, 75, 0.35)', borderRadius: '8px', background: 'rgba(201, 162, 75, 0.12)', color: '#C9A24B' },
      'data-endo-root-icon': '',
      'aria-hidden': 'true',
    }, element('svg', { viewBox: '0 0 24 24', width: 20, height: 20, fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' },
      element('path', { d: 'M8 3C6 3 5 4.5 5 7c0 3 2 5 2.5 9 .2 1.5.8 2.5 1.5 2.5.5 0 1-1 1.5-3.5.5-2 1.5-2 2 0 .5 2.5 1 3.5 1.5 3.5.7 0 1.3-1 1.5-2.5C17 12 19 10 19 7c0-2.5-1-4-3-4s-3 1-4 1-2-1-4-1Z' }),
      element('path', { d: 'M12 5v8' }))) : null,
    subject === 'Prosthodontics' ? element('span', {
      style: { display: 'grid', width: '30px', height: '30px', marginLeft: 'auto', placeItems: 'center', border: '1px solid rgba(201, 162, 75, 0.35)', borderRadius: '8px', background: 'rgba(201, 162, 75, 0.12)', color: '#C9A24B' },
      'data-prosthodontic-icon': '',
      'aria-hidden': 'true',
    }, element('svg', { viewBox: '0 0 24 24', width: 20, height: 20, fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' },
      element('path', { d: 'M4 13c1.8-3.1 4.4-4.7 8-4.7s6.2 1.6 8 4.7' }),
      element('path', { d: 'M5.2 14.2c.7 2.4 2.5 4 4.5 4 1 0 1.6-.6 2.3-.6s1.3.6 2.3.6c2 0 3.8-1.6 4.5-4' }),
      element('path', { d: 'M7 12.5h10M8 14.4v2m8-2v2' }))) : null,
    subject === 'Orthodontics' ? element('span', {
      style: { display: 'grid', width: '30px', height: '30px', marginLeft: 'auto', placeItems: 'center', border: '1px solid rgba(201, 162, 75, 0.35)', borderRadius: '8px', background: 'rgba(201, 162, 75, 0.12)', color: '#C9A24B' },
      'data-orthodontic-icon': '',
      'aria-hidden': 'true',
    }, element('svg', { viewBox: '0 0 24 24', width: 20, height: 20, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' },
      element('path', { d: 'M4 7c0 7 3.6 12 8 12s8-5 8-12' }),
      element('path', { d: 'M6 8.5h12M6.5 11.5h11M7.5 14.5h9' }),
      element('path', { d: 'M8 8.5v3m4-3v3m4-3v3' }))) : null,
    subject === 'Periodontics' ? element('span', {
      style: { display: 'grid', width: '30px', height: '30px', marginLeft: 'auto', placeItems: 'center', border: '1px solid rgba(201, 162, 75, 0.35)', borderRadius: '8px', background: 'rgba(201, 162, 75, 0.12)', color: '#C9A24B' },
      'data-periodontics-icon': '',
      'aria-hidden': 'true',
    }, element('svg', { viewBox: '0 0 24 24', width: 20, height: 20, fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' },
      element('path', { d: 'M7.5 3.5c-2.2 0-3.5 1.8-3.5 4.6 0 3.7 2.4 6.4 3.2 10.6.3 1.2.9 1.8 1.5 1.8s1.2-1.6 1.8-4.1c.3-1.2.7-1.8 1.5-1.8s1.2.6 1.5 1.8c.6 2.5 1.2 4.1 1.8 4.1s1.2-.6 1.5-1.8c.8-4.2 3.2-6.9 3.2-10.6 0-2.8-1.3-4.6-3.5-4.6-1.5 0-2.5.8-4 1.1-1.5-.3-2.5-1.1-4-1.1Z' }),
      element('path', { d: 'M5.5 10c3.5 2 9.5 2 13 0' }))) : null,
    element('h2', {
      style: { margin: '10px 0 0', color: '#FAF8F3', fontSize: '18px', fontWeight: 700, lineHeight: 1.35 },
      'data-lecture-title': '',
    }, lecture.title),
    element('p', {
      style: { margin: '10px 0 18px', color: '#E6E8EC', fontSize: '14px', lineHeight: 1.5 },
      'data-lecture-summary': '',
    }, summary),
    element('span', {
      style: { marginTop: 'auto', color: '#C9A24B', fontSize: '13px', fontWeight: 700 },
      'data-lecture-open': '',
    }, lecture.unavailable ? 'Module In Preparation' : 'Open lecture →'));
  }).concat(['Endodontics', 'Oral & Maxillofacial Surgery', 'Orthodontics', 'Pediatric Dentistry', 'Periodontics', 'Preventive Dentistry', 'Prosthodontics'].includes(subject) ? [element('a', {
    key: 'curriculum-overview',
    href: '../index.html',
    style: cardStyle,
    'data-subject-curriculum-overview': '',
    'aria-label': '5th-Year Curriculum Overview',
  },
  element('span', {
    style: { color: '#C9A24B', fontSize: '12px', fontWeight: 700, letterSpacing: '.08em' },
  }, '5TH-YEAR OVERVIEW'),
  element('h2', {
    style: { margin: '10px 0 0', color: '#FAF8F3', fontSize: '18px', fontWeight: 700, lineHeight: 1.35 },
  }, '5th-Year Curriculum Overview'),
  element('p', {
    style: { margin: '10px 0 18px', color: '#E6E8EC', fontSize: '14px', lineHeight: 1.5 },
  }, 'Browse all nine subjects, 197 lectures, clinical case labs, and exam resources.'),
  element('span', {
    style: { marginTop: 'auto', color: '#C9A24B', fontSize: '13px', fontWeight: 700 },
  }, 'Explore curriculum →'))] : [])),
  );
}