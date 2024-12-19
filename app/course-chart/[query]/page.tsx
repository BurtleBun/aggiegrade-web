'use client';

import dynamic from 'next/dynamic';
import { useParams } from 'next/navigation';
import { HeaderSearch } from '../../../components/HeaderSearch/HeaderSearch';
import { Footer } from '../../../components/Footer/Footer';
import { SubjectTableExpanded } from '../../../components/SubjectTableExpanded/SubjectTableExpanded';
import { Container, Title, Button } from '@mantine/core';
import { IconArrowLeft } from '@tabler/icons-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const ChartPage = () => {
  const params = useParams();
  const [decodedQuery, setDecodedQuery] = useState<string | null>(null);

  useEffect(() => {
    if (params.query) {
      const decoded = decodeURIComponent(params.query as string);
      setDecodedQuery(decoded);
    }
  }, [params]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <HeaderSearch />
      <div style={{ flex: 1, width: '100%', marginTop: '10px' }}>
        <Link href={`/subject?query=${decodedQuery}`}>
          <Button 
            leftSection={<IconArrowLeft size={14} />}
            variant="light"
            mb="md"
            ml="xl"
          >
            Back to Course Details
          </Button>
        </Link>
        {decodedQuery ? (
          <SubjectTableExpanded selectedQuery={decodedQuery} />
        ) : (
          <div>Loading...</div>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default dynamic(() => Promise.resolve(ChartPage), { ssr: false }); 