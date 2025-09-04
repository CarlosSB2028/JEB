import React from 'react';
import { Link } from 'react-router-dom';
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

const NewsFeed: React.FC<NewsFeedProps> = ({ news }) => {
  return (
    <div className="news-feed">
      <h2>News Feed</h2>
      <ul>
        {news.map(item => (
          <li
            key={item.id}
            className="news-item"
            style={{ cursor: 'pointer' }}
            onClick={() => window.location.href = `/news/${item.id}`}
          >
            <span className="news-title">{item.title}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default NewsFeed;
