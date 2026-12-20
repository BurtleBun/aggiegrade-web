import React from 'react';
import { Timeline, Text, Container, Title } from '@mantine/core';
import classes from './Changelog.module.css';

export function Changelog() {
  return (
    <Container className={classes.changelogContainer}>
      <div className={classes.changelogBox}>
        <Title order={1} className={classes.changelogTitle}>
          Changelog
        </Title>
      </div>
      <div className={classes.changelogBox}>
        <Timeline
          color="rgba(163, 29, 29, 1)"
          radius="lg"
          active={12}
          reverseActive
          bulletSize={23}
          className={classes.timeline}
        >
          <Timeline.Item
            lineVariant="dashed"
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <span style={{ fontSize: 'larger', fontWeight: 'bold' }}>Planned Features & Notes</span>
                <Text size="sm" c="dimmed">
                  {/* Date */}
                </Text>
              </div>
            }
            className={classes.timelineItem}
          >
            <ul style={{ margin: 0, paddingLeft: '50px', paddingBottom: '15px' }}>
              <li>
                <Text size="md">
                  <strong>Work on open-source</strong>: I plan to have most of this project open-sourced. However, I am on the fence about releasing everything because I am considering making an incentive for sponsors who want to donate to support the project. This project was all paid out of pocket, and any donations could help gain more data as well as improve the server.
                </Text>
              </li>
              <li>
                <Text size="md">
                  <strong>Mobile Responsiveness</strong>: I haven't had time to make the site usable on mobile devices, but hope to work on it in the future
                </Text>
              </li>
              <li>
                <Text size="md">
                  <strong>Course/Instructor Catalog</strong>: Rather than just searching for an instructor/course, I plan on making a hub page where all available courses and instructors are listed for browsing.
                </Text>
              </li>
            </ul>
          </Timeline.Item>

          <Timeline.Item
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <span style={{ fontSize: 'larger', fontWeight: 'bold' }}>Unreleased</span>
                <Text size="sm" c="dimmed">
                  {/* Date */}
                </Text>
              </div>
            }
            className={classes.timelineItem}
          >
            <ul style={{ margin: 0, paddingLeft: '50px', paddingBottom: '15px' }}>
              <li>
                <Text size="md">Course/instructor line charts now show every instructor/course, and clicking names below the chart filters it to just those</Text>
                <ul>
                  <li>
                    <Text size="md">Removed chart pagination and the separate full chart page</Text>
                  </li>
                </ul>
              </li>
              <li>
                <Text size="md">Search bar data is now cached, so it no longer reloads on every page</Text>
              </li>
            </ul>
          </Timeline.Item>

          <Timeline.Item
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <span style={{ fontSize: 'larger', fontWeight: 'bold' }}>v1.1.0</span>
                <Text size="sm" c="dimmed">
                  December 19, 2024
                </Text>
              </div>
            }
            className={classes.timelineItem}
          >
            <ul style={{ margin: 0, paddingLeft: '50px', paddingBottom: '15px' }}>
              <li>
                <Text size="md">Data updated for courses from 2012 - Present</Text>
              </li>
              <li>
                <Text size="md">Remastered database to fit updated data</Text>
              </li>
              <li>
                <Text size="md">Replaced pie chart with a segmented color bar for course/instructor page</Text>
              </li>
              <li>
                <Text size="md">Bar graph in course/instructor page now replaced with line chart for better visualization</Text>
                <ul>
                  <li>
                    <Text size="md">For line charts that have too many instructors/courses, an option to view the full chart in its own page via clicking on magnifying glass icon was added.</Text>
                  </li>
                  <li>
                    <Text size="md">Improved line chart tooltip with numeric sorting & color code</Text>
                  </li>
                </ul>
              </li>
              <li>
                <Text size="md">Optimized APIs</Text>
                <ul>
                  <li>
                    <Text size="md">No longer scraping data from class catalog</Text>
                  </li>
                </ul>
              </li>
              <li>
                <Text size="md">Added pagination functions to line chart and data table</Text>
                <ul>
                  <li>
                    <Text size="md">Added view options for data table pagination</Text>
                  </li>
                  <li>
                    <Text size="md">Added sorting logic for other data table columns</Text>
                  </li>
                </ul>
              </li>
              <li>
                <Text size="md">Scroll back to top button included after scrolling down far enough</Text>
              </li>
            </ul>
          </Timeline.Item>

          <Timeline.Item
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <span style={{ fontSize: 'larger', fontWeight: 'bold' }}>v1.0.1</span>
                <Text size="sm" c="dimmed">
                  October 12, 2024
                </Text>
              </div>
            }
            className={classes.timelineItem}
          >
            <ul style={{ margin: 0, paddingLeft: '50px', paddingBottom: '15px' }}>
              <li>
                <Text size="md">Filtering the "Term" column in the table will no longer sort alphabetically and will display terms in chronological order </Text>
              </li>
              <li>
                <Text size="md">Optimized API call for the searchbar</Text>
              </li>
            </ul>
          </Timeline.Item>

          <Timeline.Item
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <span style={{ fontSize: 'larger', fontWeight: 'bold' }}>v1.0.0</span>
                <Text size="sm" c="dimmed">
                  October 11, 2024
                </Text>
              </div>
            }
            className={classes.timelineItem}
          >
            <ul style={{ margin: 0, paddingLeft: '50px', paddingBottom: '15px' }}>
              <li>
                <Text size="md">
                  Frontend and backend deployed to vercel, now accessible to the public
                </Text>
              </li>
              <li>
                <Text size="md">
                  Clicking on "Updates" button in the homepage will take users to the Changelog page
                </Text>
              </li>
              <li>
                <Text size="md">
                  Clicking on "Data" button in the homepage will open the searchbar for users
                </Text>
              </li>
              <li>
                <Text size="md">Header & Footer</Text>
                <ul>
                  <li>
                    <Text size="md">Spaced out header navigation links</Text>
                  </li>
                  <li>
                    <Text size="md">Adjusted searchbar size</Text>
                  </li>
                  <li>
                    <Text size="md">Moved light/dark mode toggle to the right of footer</Text>
                  </li>
                  <li>
                    <Text size="md">
                      Hovering over light/dark mode toggle will now change cursor to pointer
                    </Text>
                  </li>
                  <li>
                    <Text size="md">
                      Searchbar now has a transition effect when opening/closing
                    </Text>
                  </li>
                </ul>
              </li>
            </ul>
          </Timeline.Item>

          <Timeline.Item
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <span style={{ fontSize: 'larger', fontWeight: 'bold' }}>v0.1.3</span>
                <Text size="sm" c="dimmed">
                  September 27, 2024
                </Text>
              </div>
            }
            className={classes.timelineItem}
          >
            <ul style={{ margin: 0, paddingLeft: '50px', paddingBottom: '15px' }}>
              <li>
                <Text size="md">Update API endpoints to be compatible with vercel deployment</Text>
              </li>
              <ul>
                <li>
                  <Text size="md">Configured CORS to work with public domain</Text>
                </li>
              </ul>
            </ul>
          </Timeline.Item>

          <Timeline.Item
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <span style={{ fontSize: 'larger', fontWeight: 'bold' }}>v0.1.2</span>
                <Text size="sm" c="dimmed">
                  September 26, 2024
                </Text>
              </div>
            }
            className={classes.timelineItem}
          >
            <ul style={{ margin: 0, paddingLeft: '50px', paddingBottom: '15px' }}>
              <li>
                <Text size="md">
                  Added data tables to Instructor and Course pages. Columns should now be able to be
                  sorted
                </Text>
              </li>
            </ul>
          </Timeline.Item>

          <Timeline.Item
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <span style={{ fontSize: 'larger', fontWeight: 'bold' }}>v0.1.1</span>
                <Text size="sm" c="dimmed">
                  September 25, 2024
                </Text>
              </div>
            }
            className={classes.timelineItem}
          >
            <ul style={{ margin: 0, paddingLeft: '50px', paddingBottom: '15px' }}>
              <li>
                <Text size="md">
                  Completed Instructor & Course pages to display data in graphs/tables
                </Text>
              </li>
            </ul>
          </Timeline.Item>

          <Timeline.Item
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <span style={{ fontSize: 'larger', fontWeight: 'bold' }}>v0.1.0</span>
                <Text size="sm" c="dimmed">
                  September 11, 2024
                </Text>
              </div>
            }
            className={classes.timelineItem}
          >
            <ul style={{ margin: 0, paddingLeft: '50px', paddingBottom: '15px' }}>
              <li>
                <Text size="md">Subject and Instructor pages are now fully functional</Text>
              </li>
            </ul>
          </Timeline.Item>

          <Timeline.Item
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <span style={{ fontSize: 'larger', fontWeight: 'bold' }}>v0.0.5</span>
                <Text size="sm" c="dimmed">
                  September 10, 2024
                </Text>
              </div>
            }
            className={classes.timelineItem}
          >
            <ul style={{ margin: 0, paddingLeft: '50px', paddingBottom: '15px' }}>
              <li>
                <Text size="md">
                  Completed Instructor & Course pages to display data in graphs/tables
                </Text>
              </li>
            </ul>
          </Timeline.Item>

          <Timeline.Item
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <span style={{ fontSize: 'larger', fontWeight: 'bold' }}>v0.0.4</span>
                <Text size="sm" c="dimmed">
                  September 8, 2024
                </Text>
              </div>
            }
            className={classes.timelineItem}
          >
            <ul style={{ margin: 0, paddingLeft: '50px', paddingBottom: '15px' }}>
              <li>
                <Text size="md">Imported new chart styles for Course & Instructor pages</Text>
              </li>
            </ul>
          </Timeline.Item>

          <Timeline.Item
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <span style={{ fontSize: 'larger', fontWeight: 'bold' }}>v0.0.3</span>
                <Text size="sm" c="dimmed">
                  September 7, 2024
                </Text>
              </div>
            }
            className={classes.timelineItem}
          >
            <ul style={{ margin: 0, paddingLeft: '50px', paddingBottom: '15px' }}>
              <li>
                <Text size="md">Instructor and Courses</Text>
                <ul>
                  <li>
                    <Text size="md">Instructor & Course pages will display a table</Text>
                  </li>
                  <li>
                    <Text size="md">Properly format data table to display dynamic course data</Text>
                  </li>
                  <li>
                    <Text size="md" fw={700} c="red">
                      Instructor data is not implemented yet
                    </Text>
                  </li>
                </ul>
              </li>
              <li>
                <Text size="md">
                  Connected frontend to backend API for Instructor and Course pages
                </Text>
              </li>
            </ul>
          </Timeline.Item>

          <Timeline.Item
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <span style={{ fontSize: 'larger', fontWeight: 'bold' }}>v0.0.2</span>
                <Text size="sm" c="dimmed">
                  September 6, 2024
                </Text>
              </div>
            }
            className={classes.timelineItem}
          >
            <ul style={{ margin: 0, paddingLeft: '50px', paddingBottom: '15px' }}>
              <li>
                <Text size="md">Header searchbar can now route to a subject page</Text>
              </li>
              <li>
                <Text size="md">Subject page will query the API for courses and display them</Text>
              </li>
              <li>
                <Text size="md" fw={700} c="red">
                  Only SUBJECT pages are currently supported
                </Text>
              </li>
            </ul>
          </Timeline.Item>

          <Timeline.Item
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <span style={{ fontSize: 'larger', fontWeight: 'bold' }}>v0.0.1</span>
                <Text size="sm" c="dimmed">
                  Sep 2, 2024
                </Text>
              </div>
            }
            className={classes.timelineItem}
          >
            <ul style={{ margin: 0, paddingLeft: '50px', paddingBottom: '15px' }}>
              <li>
                <Text size="md">
                  Enabled course/instructor searchbar functionality to work onOptionSubmit
                </Text>
              </li>
              <li>
                <Text size="md">Linked API call to the searchbar and displayed results</Text>
              </li>
              <li>
                <Text size="md">
                  Selecting option in searchbar will allow app to identify which option was selected
                </Text>
              </li>
            </ul>
          </Timeline.Item>

          <Timeline.Item
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <span style={{ fontSize: 'larger', fontWeight: 'bold' }}>v0.0</span>
                <Text size="sm" c="dimmed">
                  August 31, 2024
                </Text>
              </div>
            }
            className={classes.timelineItem}
          >
            <ul style={{ margin: 0, paddingLeft: '50px', paddingBottom: '15px' }}>
              <li>
                <Text size="md">Set up basic project structure and files</Text>
              </li>
              <li>
                <Text size="md">Configured development environment and dependencies</Text>
              </li>
              <li>
                <Text size="md">Created main page layout and footer</Text>
              </li>
              <li>
                <Text size="md">Refined footer component</Text>
              </li>
              <li>
                <Text size="md">Updated header components</Text>
              </li>
              <li>
                <Text size="md">
                  Established foundational structure for a static web application
                </Text>
              </li>
              <li>
                <Text size="md">Created basic UI components without backend functionality</Text>
              </li>
            </ul>
          </Timeline.Item>
        </Timeline>
      </div>
    </Container>
  );
}

export default Changelog;
