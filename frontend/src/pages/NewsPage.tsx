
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
    axios.get('http://localhost:3000/news')
      .then(res => {
  const mappedNews: NewsItem[] = (res.data as any[]).map((item: any) => ({
          id: item.id,
          title: item.title,
          type: item.category?.toLowerCase() || 'update',
          description:
            `Lieu: ${item.location || ''}\n` +
            `Startup ID: ${item.startup_id || ''}\n` +
            `Catégorie: ${item.category || ''}`,
          date: item.news_date || '',
          link: undefined
        }));
        setNews(mappedNews);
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
