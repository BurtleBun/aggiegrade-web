'use client';

import { HeaderSearch } from '../../components/HeaderSearch/HeaderSearch';
import { Footer } from '../../components/Footer/Footer';
import { About } from '../../components/About/About';

const AboutPage = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <HeaderSearch />
      <div style={{ flex: 1, padding: '2rem' }}>
        <About />
      </div>
      <Footer />
    </div>
  );
};

export default AboutPage;