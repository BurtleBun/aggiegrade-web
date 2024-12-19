'use client';

import dynamic from 'next/dynamic';
import { useParams } from 'next/navigation';
import { HeaderSearch } from '../../../components/HeaderSearch/HeaderSearch';
import { Footer } from '../../../components/Footer/Footer';
import { InstructorTableExpanded } from '../../../components/InstructorTableExpanded/InstructorTableExpanded';

const InstructorChartPage = () => {
  const params = useParams();
  const instructor = decodeURIComponent(params.instructor as string);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <HeaderSearch />
      <div style={{ flex: 1 }}>
        <InstructorTableExpanded selectedInstructor={instructor} />
      </div>
      <Footer />
    </div>
  );
};

export default dynamic(() => Promise.resolve(InstructorChartPage), { ssr: false }); 