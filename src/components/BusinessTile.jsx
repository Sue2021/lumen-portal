export default function BusinessTile({ name, url, icon, bg }) {
  const handleClick = () => {
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  const isEmoji = typeof icon === 'string' && icon.length <= 2

  return (
    <button
      onClick={handleClick}
      className="group flex flex-col items-center gap-2 cursor-pointer"
    >
      <div
        className={`${bg} rounded-xl shadow-md w-full aspect-square flex items-center justify-center overflow-hidden
          group-hover:scale-[1.06] group-hover:shadow-xl group-active:scale-[0.97] transition-all duration-200`}
      >
        {isEmoji
          ? <span className="text-3xl drop-shadow-sm leading-none">{icon}</span>
          : <img src={icon} alt={name} className="w-full h-full object-cover" />
        }
      </div>
      <span className="text-gray-700 font-medium text-xs text-center leading-tight w-full">
        {name}
      </span>
    </button>
  )
}
