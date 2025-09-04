
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import NewsFeed from '../components/NewsFeed';
import { NewsItem } from '../interfaces/NewsItem';

const NewsPage = () => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    setIsLoading(true);
    axios.get<NewsItem[]>('http://localhost:3000/news')
      .then(res => {
        setNews(res.data);
        setIsLoading(false);
      })
      .catch(err => {
        setError('Failed to load news.');
        setIsLoading(false);
      });
  }, []);

  return (
    <div className="news-page-container">
      {isLoading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      {!isLoading && !error && <NewsFeed news={news} />}
    </div>
  );
};

export default NewsPage;
