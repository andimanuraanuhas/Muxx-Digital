import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, CalendarDays, ChevronLeft, ChevronRight, Clock3, FolderKanban,
} from 'lucide-react';
import { getInitialCachedProjects, getServiceColor, subscribeToProjects } from '../../services/projectsService';
import './ProjectCalendar.css';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseDateKey(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '');
  if (!match) return null;

  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText) - 1;
  const day = Number(dayText);
  const date = new Date(year, month, day);

  return date.getFullYear() === year && date.getMonth() === month && date.getDate() === day
    ? date
    : null;
}

function getDeadlineKey(deadline) {
  if (typeof deadline !== 'string' || !deadline.trim()) return '';
  const value = deadline.trim();
  const datePart = value.slice(0, 10);
  if (parseDateKey(datePart)) return datePart;

  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? '' : toDateKey(parsed);
}

function getCalendarCells(year, month) {
  const firstDayOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cellCount = Math.ceil((firstDayOffset + daysInMonth) / 7) * 7;

  return Array.from({ length: cellCount }, (_, index) => {
    const day = index - firstDayOffset + 1;
    if (day < 1 || day > daysInMonth) return null;
    const date = new Date(year, month, day);
    return { day, key: toDateKey(date) };
  });
}

export default function ProjectCalendar() {
  const [today] = useState(() => new Date());
  const [projects, setProjects] = useState(() => getInitialCachedProjects());
  const [month, setMonth] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(() => toDateKey(today));
  const todayKey = toDateKey(today);

  useEffect(() => subscribeToProjects((updatedProjects) => {
    if (Array.isArray(updatedProjects)) setProjects(updatedProjects);
  }), []);

  const projectsByDate = useMemo(() => {
    return projects.reduce((grouped, project) => {
      const dateKey = getDeadlineKey(project.deadline);
      if (!dateKey) return grouped;
      if (!grouped[dateKey]) grouped[dateKey] = [];
      grouped[dateKey].push(project);
      return grouped;
    }, {});
  }, [projects]);

  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const monthPrefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
  const monthProjectCount = Object.entries(projectsByDate)
    .filter(([dateKey]) => dateKey.startsWith(monthPrefix))
    .reduce((count, [, dayProjects]) => count + dayProjects.length, 0);
  const calendarCells = useMemo(() => getCalendarCells(year, monthIndex), [year, monthIndex]);
  const selectedDateObject = parseDateKey(selectedDate);
  const selectedDateProjects = (projectsByDate[selectedDate] || [])
    .slice()
    .sort((a, b) => (a.title || '').localeCompare(b.title || ''));
  const monthLabel = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(month);
  const selectedDateLabel = selectedDateObject
    ? new Intl.DateTimeFormat('en', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }).format(selectedDateObject)
    : 'Select a day';

  const changeMonth = (offset) => {
    const nextMonth = new Date(year, monthIndex + offset, 1);
    setMonth(nextMonth);
    setSelectedDate(toDateKey(nextMonth));
  };

  return (
    <div className="dashboard-content project-calendar-page">
      <header className="dashboard-page-header calendar-page-header">
        <div>
          <span className="calendar-eyebrow">PROJECT PLANNER</span>
          <h1 className="dashboard-page-title">Project calendar</h1>
          <p className="dashboard-page-subtitle">See which project deadlines are coming up and plan your studio work.</p>
        </div>
        <Link to="/dashboard/projects" className="btn btn-primary calendar-add-link">
          <FolderKanban size={16} />
          <span>Manage projects</span>
        </Link>
      </header>

      <div className="calendar-summary-row">
        <div className="calendar-summary-icon"><CalendarDays size={20} /></div>
        <div className="calendar-summary-copy">
          <strong>{monthProjectCount}</strong>
          <span>{monthProjectCount === 1 ? 'project deadline' : 'project deadlines'} this month</span>
        </div>
        <div className="calendar-summary-date">{monthLabel}</div>
      </div>

      <div className="project-calendar-layout">
        <section className="project-calendar-card glass-card" aria-label={`${monthLabel} project deadlines`}>
          <div className="project-calendar-heading">
            <div>
              <span className="calendar-eyebrow">SCHEDULE</span>
              <h2>{monthLabel}</h2>
            </div>
            <div className="calendar-month-controls">
              <button
                type="button"
                className="calendar-month-button"
                onClick={() => changeMonth(-1)}
                aria-label="Previous month"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                className="calendar-month-button"
                onClick={() => {
                  const now = new Date();
                  setMonth(new Date(now.getFullYear(), now.getMonth(), 1));
                  setSelectedDate(toDateKey(now));
                }}
              >
                Today
              </button>
              <button
                type="button"
                className="calendar-month-button"
                onClick={() => changeMonth(1)}
                aria-label="Next month"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          <div className="project-calendar-grid">
            {WEEKDAYS.map((weekday) => (
              <div className="calendar-weekday" key={weekday}>{weekday}</div>
            ))}
            {calendarCells.map((cell, index) => {
              if (!cell) {
                return <div className="calendar-day-cell calendar-day-empty" key={`empty-${index}`} aria-hidden="true" />;
              }

              const dayProjects = projectsByDate[cell.key] || [];
              const isSelected = selectedDate === cell.key;
              const isToday = todayKey === cell.key;
              return (
                <button
                  type="button"
                  key={cell.key}
                  className={`calendar-day-cell ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''} ${dayProjects.length ? 'has-projects' : ''}`}
                  onClick={() => setSelectedDate(cell.key)}
                  aria-pressed={isSelected}
                  aria-label={`${cell.key}${dayProjects.length ? `, ${dayProjects.length} project ${dayProjects.length === 1 ? 'deadline' : 'deadlines'}` : ''}`}
                >
                  <span className="calendar-day-number">{cell.day}</span>
                  {dayProjects.length > 0 && (
                    <>
                      <span className="calendar-day-count">{dayProjects.length}</span>
                      <span className="calendar-day-dots" aria-hidden="true">
                        {dayProjects.slice(0, 3).map((project) => (
                          <span key={project.id || project.title} style={{ backgroundColor: getServiceColor(project.service) }} />
                        ))}
                      </span>
                    </>
                  )}
                </button>
              );
            })}
          </div>
          <div className="calendar-legend">
            <span className="calendar-legend-dot" />
            <span>Project deadline</span>
          </div>
        </section>

        <aside className="calendar-agenda glass-card">
          <div className="calendar-agenda-header">
            <div>
              <span className="calendar-eyebrow">DAY PLAN</span>
              <h2>{selectedDateLabel}</h2>
            </div>
            <span className="calendar-agenda-count">{selectedDateProjects.length}</span>
          </div>

          {selectedDateProjects.length > 0 ? (
            <div className="calendar-project-list">
              {selectedDateProjects.map((project, index) => (
                <article className="calendar-project-item" key={project.id || `${project.title}-${index}`}>
                  <span className="calendar-project-accent" style={{ backgroundColor: getServiceColor(project.service) }} />
                  <div className="calendar-project-copy">
                    <strong>{project.title || 'Untitled project'}</strong>
                    <span>{project.client || 'Client not assigned'}</span>
                    <div className="calendar-project-meta">
                      <span>{project.service || 'Creative project'}</span>
                      <span className={`calendar-project-status ${project.status === 'Completed' ? 'completed' : ''}`}>
                        {project.status || 'Active'}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="calendar-agenda-empty">
              <span className="calendar-empty-icon"><Clock3 size={20} /></span>
              <strong>No deadlines on this day</strong>
              <p>Choose another date or add a deadline to a project.</p>
              <Link to="/dashboard/projects" className="calendar-empty-link">
                Open projects <ArrowRight size={14} />
              </Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
