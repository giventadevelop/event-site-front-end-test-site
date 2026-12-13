export default function HomepageAboutSection() {
  return (
    <section id="about-us" className="mh-about" aria-label="About Us">
      <div>
        <span id="about-us-label" className="mh-eyebrow" style={{ marginBottom: 14 }}>
          About Us
        </span>
        <h2>Preserve and promote the rich cultural heritage of Kerala</h2>
      </div>
      <div className="mh-about-copy">
        <p>
          Event Site Test is a vibrant,
          community-driven organization based in New Jersey, USA, dedicated to reviving real
          Malayali culture, empowering the next generation through education, and offering a
          nostalgic sense of home to our community.
        </p>
        <p>
          Our mission is to preserve and promote the rich cultural heritage of Kerala while
          fostering a deeper connection among Malayalis in the USA, creating a sense of belonging
          and unity.
        </p>
        <div className="mh-about-legal">
          <p className="mh-eyebrow" style={{ color: 'var(--mh-neutral-700)' }}>
            Legal name
          </p>
          <p className="mh-about-legal-name">
            Event Site Test
          </p>
          <p className="mh-about-legal-contact">
            New Jersey, USA ·{' '}
            <a href="tel:+19734826159">(973) 482-6159</a> ·{' '}
            <a href="mailto:keralacenternj@gmail.com">keralacenternj@gmail.com</a>
          </p>
        </div>
      </div>
    </section>
  );
}
