'use client';

import { HeaderSearch } from '../../components/HeaderSearch/HeaderSearch';
import { Footer } from '../../components/Footer/Footer';
import { Changelog } from '../../components/Changelog/Changelog';

const ChangelogPage = () => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <HeaderSearch />
      <div style={{ flex: 1, padding: '2rem' }}>
        <Changelog />
      </div>
      <Footer />
    </div>
  );
};

export default ChangelogPage;
