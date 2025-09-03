import React, { useEffect, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import '../../SCSS/EventsPage.scss';

interface Event {
  id: number;
  name: string;
  dates: string;
  description: string;
  location?: string;
  event_type?: string;
  target_audience?: string;
}

const EventsPage: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  useEffect(() => {
    fetch('/events')
      .then(async res => {
        const text = await res.text();
        try {
          const data = JSON.parse(text);
          setEvents(data);
        } catch (err) {
          console.error('Erreur de parsing JSON:', err);
        }
      });
  }, []);

  const calendarEvents = events.map(e => ({
    id: String(e.id),
    title: e.name,
    start: e.dates,
    extendedProps: { ...e }
  }));

  const handleEventClick = (info: any) => {
    const eventProps = info.event.extendedProps;
    setSelectedEvent(eventProps as Event);
  };

  return (
  <div className="events-page-container fade-in">
      <h2>Events Calendar</h2>
      <div className="events-flex-layout">
        <div className="events-calendar-wrapper">
          <FullCalendar
            plugins={[dayGridPlugin]}
            initialView="dayGridMonth"
            events={calendarEvents}
            eventClick={handleEventClick}
            height={700}
          />
        </div>
        {selectedEvent && (
          <div className="event-modal event-modal-side">
            <h3>{selectedEvent.name}</h3>
            <p><strong>Date :</strong> {selectedEvent.dates}</p>
            <p><strong>Place :</strong> {selectedEvent.location}</p>
            <p><strong>Type :</strong> {selectedEvent.event_type}</p>
            <p><strong>Audience :</strong> {selectedEvent.target_audience}</p>
            <p>{selectedEvent.description}</p>
            <button onClick={() => setSelectedEvent(null)}>Close</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventsPage;
