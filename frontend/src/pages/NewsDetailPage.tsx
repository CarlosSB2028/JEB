import React, { useEffect, useState } from 'react';
import '../../SCSS/NewsDetailPage.scss';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { NewsItem } from '../interfaces/NewsItem';

const NewsDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [news, setNews] = useState<NewsItem | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    setIsLoading(true);
    axios.get('http://localhost:3000/news')
      .then(res => {
        const allNews = res.data as any[];
        const item = allNews.find(n => String(n.id) === String(id));
        if (!item) {
          setError('News not found.');
          setIsLoading(false);
          return;
        }
        const mappedNews: NewsItem = {
          id: item.id,
          title: item.title,
          type: item.category?.toLowerCase() || 'update',
          description:
            `Lieu: ${item.location || ''}\n` +
            `Startup ID: ${item.startup_id || ''}\n` +
            `Catégorie: ${item.category || ''}`,
          date: item.news_date || '',
          link: undefined
        };
        setNews(mappedNews);
        setIsLoading(false);
      })
      .catch(err => {
        setError('Failed to load news detail.');
        setIsLoading(false);
      });
  }, [id]);

  if (isLoading) return <p>Loading...</p>;
  if (error) return <p className="error">{error}</p>;
  if (!news) return <p>News not found.</p>;

  return (
    <div className="news-detail-page">
      <h2>{news.title}</h2>
      <p><strong>Type:</strong> {news.type}</p>
      <p><strong>Date:</strong> {news.date ? new Date(news.date).toLocaleDateString() : ''}</p>
      <p><strong>Description:</strong> {news.description}</p>
      {news.link && (
        <p><a href={news.link} target="_blank" rel="noopener noreferrer">Lien</a></p>
      )}
    </div>
  );
};

export default NewsDetailPage;
