import { useAuth } from '../context/AuthContext';

export default function WishlistButton({ carId, carName, className = '' }) {
  const { wishlist, toggleWishlist } = useAuth();
  const isSaved = wishlist.includes(carId);

  const handleClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(carId);
  };

  return (
    <button
      type="button"
      className={`wishlist-btn${isSaved ? ' saved' : ''} ${className}`.trim()}
      onClick={handleClick}
      aria-label={
        isSaved
          ? `Remove ${carName || 'vehicle'} from My Garage`
          : `Save ${carName || 'vehicle'} to My Garage`
      }
      aria-pressed={isSaved}
      title={isSaved ? 'Saved in My Garage' : 'Save to My Garage'}
    >
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill={isSaved ? '#E60000' : 'none'}
        stroke={isSaved ? '#E60000' : 'currentColor'}
        strokeWidth="1.8"
      >
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    </button>
  );
}
