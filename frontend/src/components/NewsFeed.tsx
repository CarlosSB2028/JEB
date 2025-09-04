import React from 'react';
import '../../SCSS/NewsFeed.scss';
import { NewsItem } from '../interfaces/NewsItem';

interface NewsFeedProps {
  news: NewsItem[];
}

const typeLabels: Record<NewsItem['type'], string> = {
  update: 'Update',
  fundraising: 'Fundraising',
  event: 'Event',
  competition: 'Competition',
  call: 'Call for Projects',
};


function formatDate(dateStr?: string): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (!isNaN(date.getTime())) {
    return date.toLocaleDateString();
  }
  return '';
}

const NewsFeed: React.FC<NewsFeedProps> = ({ news }) => (
  <div className="news-feed">
    <h2>News Feed</h2>
    <ul>
      {news.map(item => (
        <li key={item.id} className={`news-item news-item--${item.type}`}>
          <span className="news-type">{typeLabels[item.type]}</span>
          <span className="news-title"><i className="fa-solid fa-newspaper" style={{marginRight: '0.35em', opacity: 0.7}}></i>{item.title}</span>
            <span className="news-date">{item.date ? new Date(item.date).toLocaleDateString() : ''}</span>
          <p className="news-description">{item.description}</p>
        </li>
      ))}
    </ul>
  </div>
);

export default NewsFeed;
