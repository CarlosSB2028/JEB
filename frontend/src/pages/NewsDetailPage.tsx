import React, { useEffect, useState } from 'react';
import '../../SCSS/NewsDetailPage.scss';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import { NewsItem } from '../interfaces/NewsItem';

const NewsDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [news, setNews] = useState<NewsItem | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    setIsLoading(true);
    axios.get(`http://localhost:3000/news/${id}`)
      .then(res => {
        const item: any = res.data;
        if (!item) {
          setError('News not found.');
          setIsLoading(false);
          return;
        }
        const mappedNews: NewsItem = {
          id: item.id,
          title: item.title,
          type: item.category?.toLowerCase() || 'update',
          description: item.description || '',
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
      <button
        className="back-button"
        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2em', marginBottom: '1em', display: 'flex', alignItems: 'center', gap: '0.5em' }}
        onClick={() => navigate(-1)}
      >
        <i className="fa-solid fa-arrow-left"></i> Back
      </button>
      <h2>{news.title}</h2>
      <div style={{ fontStyle: 'italic', marginBottom: '0.5em', display: 'flex', gap: '0.5em', alignItems: 'center' }}>
        <span>{news.date ? new Date(news.date).toLocaleDateString() : ''}</span>
        <span>-</span>
        <span>{news.type}</span>
      </div>
      <ReactMarkdown children={news.description || ''} />
      {news.link && (
        <p><a href={news.link} target="_blank" rel="noopener noreferrer">Lien</a></p>
      )}
    </div>
  );
};

export default NewsDetailPage;
