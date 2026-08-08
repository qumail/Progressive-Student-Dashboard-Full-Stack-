import {
  useEffect,
  useState,
} from 'react';

import {
  Recommendation,
} from '../../types';

import {
  getRecommendations,
} from '../../services/recommendations';

import RecommendationCard from './RecommendationCard';

export default function Recommendations() {
  const [recommendations, setRecommendations] =
    useState<Recommendation[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadRecommendations() {
      try {
        setLoading(true);
        setError(null);

        const data =
          await getRecommendations();

        if (mounted) {
          setRecommendations(
            data.recommendations
          );
        }
      } catch (err) {
        if (mounted) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load recommendations'
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadRecommendations();

    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <section className="recommendations">
        <div className="section-header">
          <h2>Recommended for You</h2>
        </div>

        <div className="recommendations-loading">
          Loading recommendations...
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="recommendations">
        <div className="section-header">
          <h2>Recommended for You</h2>
        </div>

        <div className="recommendations-error">
          Unable to load recommendations.
        </div>
      </section>
    );
  }

  if (recommendations.length === 0) {
    return (
      <section className="recommendations">
        <div className="section-header">
          <h2>Recommended for You</h2>
        </div>

        <div className="recommendations-empty">
          You're all caught up! 🎉
        </div>
      </section>
    );
  }

  return (
    <section className="recommendations">
      <div className="section-header">
        <div>
          <h2>Recommended for You</h2>
          <p>
            Based on your learning progress
          </p>
        </div>
      </div>

      <div className="recommendations-grid">
        {recommendations.map(
          (recommendation) => (
            <RecommendationCard
              key={`${recommendation.courseId}-${recommendation.lessonId}`}
              recommendation={recommendation}
            />
          )
        )}
      </div>
    </section>
  );
}