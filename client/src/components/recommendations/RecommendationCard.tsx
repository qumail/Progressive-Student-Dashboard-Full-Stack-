import { useNavigate } from 'react-router-dom';
import { Recommendation } from '../../types';

interface RecommendationCardProps {
  recommendation: Recommendation;
}

function getRecommendationLabel(type: Recommendation['type']) {
  switch (type) {
    case 'CONTINUE_COURSE':
      return 'Continue Learning';

    case 'START_COURSE':
      return 'Recommended for You';

    case 'RETURN_TO_COURSE':
      return 'Get Back to Learning';

    default:
      return 'Recommended';
  }
}

function getRecommendationIcon(type: Recommendation['type']) {
  switch (type) {
    case 'CONTINUE_COURSE':
      return '▶';

    case 'START_COURSE':
      return '🚀';

    case 'RETURN_TO_COURSE':
      return '↩';

    default:
      return '→';
  }
}

export default function RecommendationCard({
  recommendation,
}: RecommendationCardProps) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(
      `/courses/${recommendation.courseId}`
    );
  };

  return (
    <div className="recommendation-card">
      <div className="recommendation-card__icon">
        {getRecommendationIcon(
          recommendation.type
        )}
      </div>

      <div className="recommendation-card__content">
        <span className="recommendation-card__label">
          {getRecommendationLabel(
            recommendation.type
          )}
        </span>

        <h3>{recommendation.title}</h3>

        <p>{recommendation.description}</p>

        <button
          type="button"
          onClick={handleClick}
        >
          Start Lesson →
        </button>
      </div>
    </div>
  );
}