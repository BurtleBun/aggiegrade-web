'use client';
import { Table, Loader, Text, Container, Title, Divider, Tooltip, Badge, Affix, Button, Transition } from '@mantine/core';
import { BarChart, LineChart } from '@mantine/charts';
import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import '@mantine/charts/styles.css';
import { DataTable, type DataTableSortStatus } from 'mantine-datatable';
import sortBy from 'lodash/sortBy';
import { IconArrowUp, IconSearch } from '@tabler/icons-react';
import { useWindowScroll } from '@mantine/hooks';
import { rem } from '@mantine/core';
import Link from 'next/link';

interface InstructorTableProps {
  selectedInstructor: string | null;
}

// Define the data structure for each row
interface InstructorSectionData extends Record<string, unknown> {
  semester: string;
  year: string;
  subject: string;
  course: string;
  section: string;
  courseTitle: string;
  totalStudents: number;
  a: number;
  b: number;
  c: number;
  d: number;
  f: number;
  droppedWithdrawn: number;
  incomplete: number;
  satisfactory: number;
  unsatisfactory: number;
  noGrade: number;
  averageGPA: number;
}

export function InstructorTable({ selectedInstructor }: InstructorTableProps) {
  const searchParams = useSearchParams();
  const instructorName = searchParams.get('instructor');
  const [sectionsData, setSectionsData] = useState<InstructorSectionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [instructorChartData, setInstructorChartData] = useState<any[]>([]);
  const [sortStatus, setSortStatus] = useState<DataTableSortStatus>({
    columnAccessor: 'term',
    direction: 'asc',
  });
  const [sortedRows, setSortedRows] = useState<any[]>([]);
  const [hoveredCourse, setHoveredCourse] = useState<string | null>(null);
  const [scroll, scrollTo] = useWindowScroll();
  const PAGE_SIZES = [10, 25, 50, 100];
  const [pageSize, setPageSize] = useState(PAGE_SIZES[0]);
  const [page, setPage] = useState(1);
  const [currentLegendPage, setCurrentLegendPage] = useState(1);
  const INSTRUCTORS_PER_PAGE = 30;

  const sortTerms = (a: string, b: string) => {
    const [aSemester, aYear] = a.split(' ');
    const [bSemester, bYear] = b.split(' ');

    if (aYear !== bYear) {
      return parseInt(aYear) - parseInt(bYear);
    }

    const semesterOrder = { SPRING: 0, SUMMER: 1, FALL: 2 };
    return semesterOrder[aSemester as keyof typeof semesterOrder] - semesterOrder[bSemester as keyof typeof semesterOrder];
  };

  const processChartData = useCallback((data: InstructorSectionData[]) => {
    const termMap = new Map<string, { [course: string]: number[] }>();

    // Group all GPAs by term and course
    data.forEach((item) => {
      const term = `${item.semester.toUpperCase()} ${item.year}`;
      const course = `${item.subject} ${item.course}`;
      
      if (!termMap.has(term)) {
        termMap.set(term, {});
      }
      const termData = termMap.get(term)!;
      
      if (!termData[course]) {
        termData[course] = [];
      }
      
      if (!isNaN(item.averageGPA)) {
        termData[course].push(item.averageGPA);
      }
    });

    // Transform into Mantine's expected format
    const chartData = Array.from(termMap.entries()).map(([term, courses]) => {
      const result: { [key: string]: any } = { term };
      
      Object.entries(courses).forEach(([course, gpas]) => {
        const avgGPA = gpas.reduce((sum, gpa) => sum + gpa, 0) / gpas.length;
        result[course] = Number(avgGPA.toFixed(2));
      });
      
      return result;
    });

    // Sort terms chronologically
    return chartData.sort((a, b) => {
      const [aSemester, aYear] = a.term.split(' ');
      const [bSemester, bYear] = b.term.split(' ');

      if (aYear !== bYear) {
        return parseInt(aYear) - parseInt(bYear);
      }

      const semesterOrder = { SPRING: 0, SUMMER: 1, FALL: 2 };
      return (
        semesterOrder[aSemester as keyof typeof semesterOrder] -
        semesterOrder[bSemester as keyof typeof semesterOrder]
      );
    });
  }, []);

  useEffect(() => {
    const sorted = [...sectionsData];
    if (sortStatus.columnAccessor === 'term') {
      sorted.sort((a, b) => {
        const termA = `${a.semester} ${a.year}`;
        const termB = `${b.semester} ${b.year}`;
        return sortTerms(termA, termB);
      });
    } else if (sortStatus.columnAccessor === 'courseTitle') {
      sorted.sort((a, b) => a.courseTitle.localeCompare(b.courseTitle));
    } else {
      sorted.sort((a, b) => {
        const aValue = Number(a[sortStatus.columnAccessor as keyof InstructorSectionData]) || 0;
        const bValue = Number(b[sortStatus.columnAccessor as keyof InstructorSectionData]) || 0;
        return aValue - bValue;
      });
    }
    setSortedRows(sortStatus.direction === 'desc' ? sorted.reverse() : sorted);
  }, [sortStatus, sectionsData]);

  useEffect(() => {
    if (instructorName) {
      const fetchSectionsData = async () => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/instructor-detailed-sections?instructor=${encodeURIComponent(
              instructorName
            )}`
          );
          if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
          const data = await response.json();

          const processedData: InstructorSectionData[] = data.map((item: any) => ({
            semester: item.Term.split(' ')[0],
            year: item.Term.split(' ')[1],
            subject: item.SubjectCode,
            course: item.CourseNumber,
            section: item.Section || 'N/A',
            courseTitle: item.CourseTitle || 'Unknown',
            totalStudents: item.TotalStudents || 0,
            a: item.A || 0,
            b: item.B || 0,
            c: item.C || 0,
            d: item.D || 0,
            f: item.F || 0,
            droppedWithdrawn: item.DroppedWithdrawn || 0,
            incomplete: item.Incomplete || 0,
            satisfactory: item.Satisfactory || 0,
            unsatisfactory: item.Unsatisfactory || 0,
            noGrade: item.NoGrade || 0,
            averageGPA: item.Average_GPA || 0,
          }));

          setSectionsData(processedData);

          // Process data for the chart
          const chartData = processChartData(processedData);
          setInstructorChartData(chartData);
          // console.log('Instructor Chart Data:', chartData); // Debugging
        } catch (error) {
          console.error('Failed to fetch section data:', error);
        } finally {
          setLoading(false);
        }
      };

      fetchSectionsData();
    }
  }, [instructorName, processChartData]);

  if (loading) {
    return (
      <div>
        <Loader size="lg" />
        <Text>Loading instructor sections...</Text>
      </div>
    );
  }

  const getAllCourses = (data: any[]) => {
    const courses = new Set<string>();
    data.forEach(item => {
      Object.keys(item).forEach(key => {
        if (key !== 'term') courses.add(key);
      });
    });
    return Array.from(courses);
  };

  // Calculate average GPA and drop/withdraw rate
  const totalGPA = sectionsData.reduce((sum, item) => sum + item.averageGPA * item.totalStudents, 0);
  const totalStudents = sectionsData.reduce((sum, item) => sum + item.totalStudents, 0);
  const averageGPA = totalStudents ? (totalGPA / totalStudents).toFixed(2) : 'N/A';

  const totalDroppedWithdrawn = sectionsData.reduce((sum, item) => sum + item.droppedWithdrawn, 0);
  const dropWithdrawRate = totalStudents
    ? ((totalDroppedWithdrawn / totalStudents) * 100).toFixed(2)
    : 'N/A';

  // Calculate basic information
  const terms = sectionsData.map((item) => `${item.semester.toUpperCase()} ${item.year}`);
  const sortedTerms = terms.sort((a, b) => {
    const [aSemester, aYear] = a.split(' ');
    const [bSemester, bYear] = b.split(' ');

    if (aYear !== bYear) {
      return parseInt(aYear) - parseInt(bYear);
    }

    const semesterOrder = { SPRING: 0, SUMMER: 1, FALL: 2 };
    return (
      semesterOrder[aSemester as keyof typeof semesterOrder] -
      semesterOrder[bSemester as keyof typeof semesterOrder]
    );
  });
  const earliestRecord = sortedTerms.length ? sortedTerms[0] : 'N/A';
  const latestRecord = sortedTerms.length ? sortedTerms[sortedTerms.length - 1] : 'N/A';
  const courses = new Set(sectionsData.map((item) => `${item.subject} ${item.course}`));
  const numberOfCourses = courses.size;
  const numberOfSections = sectionsData.length;
  const averageStudentsPerSection = numberOfSections
    ? Math.ceil(totalStudents / numberOfSections)
    : 'N/A';

  // Aggregate student grades for the DonutChart
  const gradeCounts = sectionsData.reduce(
    (acc, item) => {
      acc.a += item.a;
      acc.b += item.b;
      acc.c += item.c;
      acc.d += item.d;
      acc.f += item.f;
      acc.q += item.droppedWithdrawn;
      acc.i += item.incomplete;
      acc.s += item.satisfactory;
      acc.u += item.unsatisfactory;
      acc.x += item.noGrade;
      return acc;
    },
    { a: 0, b: 0, c: 0, d: 0, f: 0, q: 0, i: 0, s: 0, u: 0, x: 0 }
  );

  const paginatedCourses = getAllCourses(instructorChartData).slice(
    (currentLegendPage - 1) * INSTRUCTORS_PER_PAGE,
    currentLegendPage * INSTRUCTORS_PER_PAGE
  );

  return (
    <Container size="lg" style={{ padding: '0px', marginTop: '20px' }}>
      <Title order={1} style={{ marginBottom: '5px' }}>
        {instructorName}
      </Title>

      {/* GPA and Drop/Withdraw Rate Badges */}
      <Tooltip
        label="Grade Point Average"
        position="bottom"
        offset={5}
        transitionProps={{ transition: 'fade-down', duration: 300 }}
      >
        <Badge color="blue" size="lg" style={{ marginRight: '10px' }}>
          {averageGPA} GPA
        </Badge>
      </Tooltip>
      <Tooltip
        label="Drop/Withdraw Rate"
        position="bottom"
        offset={5}
        transitionProps={{ transition: 'fade-down', duration: 300 }}
      >
        <Badge color="red" size="lg">{dropWithdrawRate}% D/W</Badge>
      </Tooltip>

      <Divider my="md" size={8} label="Basic Information" />
      <div>
        <Text>Earliest Record: {earliestRecord}</Text>
        <Text>Latest Record: {latestRecord}</Text>
        <Text># of Courses: {numberOfCourses}</Text>
        <Text># of Sections: {numberOfSections}</Text>
        <Text>Average # of Students per Section: {averageStudentsPerSection}</Text>
      </div>

      <Divider my="md" size={8} label="Data" />
      <Title order={4} style={{ marginBottom: '20px' }}>
        Average GPA over time by Instructor
      </Title>
      <div style={{ marginBottom: '30px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
          <div style={{ flex: 1 }}>
            <LineChart
              h={400}
              data={instructorChartData}
              dataKey="term"
              xAxisLabel="Term"
              yAxisLabel="Average GPA"
              series={paginatedCourses.map((course, index) => ({
                name: course,
                color: `var(--mantine-color-${['indigo', 'blue', 'teal', 'cyan', 'green', 'yellow', 'orange', 'red'][index % 8]}-6)`,
                opacity: hoveredCourse ? (hoveredCourse === course ? 1 : 0.2) : 1
              }))}
              tickLine="xy"
              yAxisProps={{ domain: [2, 4] }}
              withLegend
              curveType="linear"
              connectNulls
              tooltipAnimationDuration={200}
              tooltipProps={{
                content: ({ payload, label }) => {
                  if (!payload || payload.length === 0) return null;
                  
                  // Sort payload by numeric value in descending order
                  const sortedPayload = [...payload].sort((a, b) => {
                    const aValue = a?.value ? Number(a.value) : -Infinity;
                    const bValue = b?.value ? Number(b.value) : -Infinity;
                    return bValue - aValue;
                  }).filter(entry => entry.value !== null && entry.value !== undefined);
                  
                  return (
                    <div style={{ 
                      background: 'var(--mantine-color-body)', 
                      padding: '6px',
                      border: '1px solid var(--mantine-color-default-border)',
                      borderRadius: '4px'
                    }}>
                      <div style={{ marginBottom: '4px' }}>{label}</div>
                      {sortedPayload.map((entry, index) => (
                        <div key={index} style={{ 
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                          color: entry.color 
                        }}>
                          <span>●</span>
                          <span>
                            {entry.name}: {Number(entry.value).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>
                  );
                }
              }}
              legendProps={{
                verticalAlign: 'bottom',
                height: 100,
                wrapperStyle: { 
                  paddingBottom: '20px',
                  maxHeight: '150px',
                  overflowY: 'auto',
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'center'
                }
              }}
            />
          </div>
          
          <Tooltip 
            label="View full chart"
            position="left"
            transitionProps={{ transition: 'fade-right', duration: 300 }}
          >
            <Link 
              href={`/instructor-chart/${encodeURIComponent(instructorName || '')}`}
              style={{
                backgroundColor: 'var(--mantine-color-blue-6)',
                padding: '8px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: 'white',
                height: 'fit-content',
                transition: 'transform 0.2s ease'
              }}
            >
              <IconSearch size={20} />
            </Link>
          </Tooltip>
        </div>
        
        {/* Add pagination controls */}
        <div style={{ 
          display: 'flex',
          justifyContent: 'center',
          gap: '10px',
          marginBottom: '50px',
          marginTop: '-10px'
        }}>
          <Button
            size="xs"
            variant="light"
            disabled={currentLegendPage === 1}
            onClick={() => setCurrentLegendPage(prev => Math.max(1, prev - 1))}
          >
            Previous
          </Button>
          <Text size="sm" style={{ alignSelf: 'center' }}>
            Page {currentLegendPage} of {Math.ceil(getAllCourses(instructorChartData).length / INSTRUCTORS_PER_PAGE)}
          </Text>
          <Button
            size="xs"
            variant="light"
            disabled={currentLegendPage >= Math.ceil(getAllCourses(instructorChartData).length / INSTRUCTORS_PER_PAGE)}
            onClick={() => setCurrentLegendPage(prev => prev + 1)}
          >
            Next
          </Button>
        </div>
      </div>

      <Divider my="md" size={8} label="Grade Distribution" />
      <div style={{ 
        width: '100%', 
        height: '40px', 
        display: 'flex',
        borderRadius: '4px',
        overflow: 'hidden'
      }}>
        {[
          { grade: 'A', count: gradeCounts.a, color: 'var(--mantine-color-green-6)' },
          { grade: 'B', count: gradeCounts.b, color: 'var(--mantine-color-blue-6)' },
          { grade: 'C', count: gradeCounts.c, color: 'var(--mantine-color-yellow-6)' },
          { grade: 'D', count: gradeCounts.d, color: 'var(--mantine-color-orange-6)' },
          { grade: 'F', count: gradeCounts.f, color: 'var(--mantine-color-red-6)' },
          { grade: 'Q', count: gradeCounts.q, color: 'var(--mantine-color-gray-6)' },
          { grade: 'I', count: gradeCounts.i, color: 'var(--mantine-color-violet-6)' },
          { grade: 'S', count: gradeCounts.s, color: 'var(--mantine-color-teal-6)' },
          { grade: 'U', count: gradeCounts.u, color: 'var(--mantine-color-pink-6)' },
          { grade: 'X', count: gradeCounts.x, color: 'var(--mantine-color-white)' }
        ].filter(grade => grade.count > 0)
          .map(grade => {
            const percentage = (grade.count / totalStudents) * 100;
            return (
              <Tooltip 
                key={grade.grade} 
                label={`${grade.grade}: ${grade.count} (${percentage.toFixed(1)}%)`}
                transitionProps={{ transition: 'fade-up', duration: 300 }}
              >
                <div 
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: grade.color,
                    transition: 'width 0.3s ease',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    textShadow: '1px 1px 2px rgba(0,0,0,0.5)'
                  }}
                >
                  {percentage > 3 ? grade.grade : ''}
                </div>
              </Tooltip>
            );
          })}
      </div>

      <div style={{ marginBottom: '20px', marginTop: '10px', textAlign: 'center', fontWeight: 'bold' }}>
        <Text>
          <span style={{ color: 'var(--mantine-color-green-6)', fontWeight: 'bold' }}>A: {gradeCounts.a}</span>&nbsp;|&nbsp;
          <span style={{ color: 'var(--mantine-color-blue-6)', fontWeight: 'bold' }}>B: {gradeCounts.b}</span>&nbsp;|&nbsp;
          <span style={{ color: 'var(--mantine-color-yellow-6)', fontWeight: 'bold' }}>C: {gradeCounts.c}</span>&nbsp;|&nbsp;
          <span style={{ color: 'var(--mantine-color-orange-6)', fontWeight: 'bold' }}>D: {gradeCounts.d}</span>&nbsp;|&nbsp;
          <span style={{ color: 'var(--mantine-color-red-6)', fontWeight: 'bold' }}>F: {gradeCounts.f}</span>&nbsp;|&nbsp;
          <span style={{ color: 'var(--mantine-color-gray-6)', fontWeight: 'bold' }}>Drop/Withdraw: {gradeCounts.q}</span>&nbsp;|&nbsp;
          <span style={{ color: 'var(--mantine-color-violet-6)', fontWeight: 'bold' }}>Incomplete: {gradeCounts.i}</span>&nbsp;|&nbsp;
          <span style={{ color: 'var(--mantine-color-teal-6)', fontWeight: 'bold' }}>Satisfactory: {gradeCounts.s}</span>&nbsp;|&nbsp;
          <span style={{ color: 'var(--mantine-color-pink-6)', fontWeight: 'bold' }}>Unsatisfactory: {gradeCounts.u}</span>&nbsp;|&nbsp;
          <span style={{ color: 'var(--mantine-color-white)', fontWeight: 'bold' }}>No Grade: {gradeCounts.x}</span>
        </Text>
      </div>


      {/* Paginated DataTable */}
      <DataTable
        columns={[
          { 
            accessor: 'term',
            title: (
              <Tooltip 
                label="Academic Semester"
                transitionProps={{ transition: 'fade-up', duration: 300 }}
              >
                <span>Term</span>
              </Tooltip>
            ),
            render: (record) => `${record.semester} ${record.year}`,
            sortable: true 
          },
          { accessor: 'course', title: 'Course', sortable: true },
          { accessor: 'section', title: 'Section', sortable: true },
          { accessor: 'courseTitle', title: 'Course Title', sortable: true },
          { accessor: 'totalStudents', title: '# Enrolled', sortable: true },
          { accessor: 'a', title: 'A', sortable: true },
          { accessor: 'b', title: 'B', sortable: true },
          { accessor: 'c', title: 'C', sortable: true },
          { accessor: 'd', title: 'D', sortable: true },
          { accessor: 'f', title: 'F', sortable: true },
          { accessor: 'droppedWithdrawn', title: 'Q', sortable: true },
          { accessor: 'incomplete', title: 'I', sortable: true },
          { accessor: 'satisfactory', title: 'S', sortable: true },
          { accessor: 'unsatisfactory', title: 'U', sortable: true },
          { accessor: 'noGrade', title: 'X', sortable: true },
          { accessor: 'averageGPA', title: 'Average GPA', sortable: true },
        ]}
        sortStatus={sortStatus}
        onSortStatusChange={setSortStatus}
        records={sortedRows.slice((page - 1) * pageSize, page * pageSize)}
        striped
        highlightOnHover
        withTableBorder
        withColumnBorders
        borderRadius="sm"
        verticalAlign="center"
        totalRecords={sortedRows.length}
        recordsPerPage={pageSize}
        page={page}
        onPageChange={setPage}
        recordsPerPageOptions={PAGE_SIZES}
        onRecordsPerPageChange={(ps) => {
          setPageSize(ps);
          setPage(1);
        }}
      />

      {/* Scroll to Top Button */}
      <Affix position={{ bottom: rem(15), right: rem(25) }}>
        <Transition transition="slide-up" mounted={scroll.y > 300}>
          {(transitionStyles) => (
            <Button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              p="xs"
              style={transitionStyles}
            >
              <IconArrowUp size={18} />
            </Button>
          )}
        </Transition>
      </Affix>
    </Container>
  );
}
