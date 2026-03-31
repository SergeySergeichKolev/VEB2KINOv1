import "../Styles/Movie.css";
interface MovieProps {
  title: string;
  image: string;
  onClick: () => void;
}

export default function Movie({ title, image, onClick }: MovieProps) {
  return (
    <div className="film" onClick={onClick}>
      <img className="film__image" src={image}></img>
      <h2 className="film__title">{title}</h2>
    </div>
  );
}
