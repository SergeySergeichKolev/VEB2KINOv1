import { useState, useEffect } from "react";
import { IMovie } from "./Data/interfaces";
import Movie from "./Components/Movie";
import { supabase } from "./supabase";
import MovieInfo from "./Components/MovieInfo";
import "./Styles/App.css";
import Popup from "./Components/Popup";

export default function App() {
  const [movies, setMovies] = useState<IMovie[]>([]);
  const [activeFilm, setActiveFilm] = useState<IMovie>(movies[0]);

  useEffect(() => {
    async function loadFilms() {
      const { data } = await supabase.from("KINO_Movies").select("*");

      if (data) {
        console.log("data load");
        setMovies(data);
      }
    }

    loadFilms();
  }, []);

  function handleClick(film: IMovie): void {
    setActiveFilm(film);
  }

  return (
    <div className="main">
      {activeFilm ? <MovieInfo film={activeFilm}></MovieInfo> : <p></p>}

      <ul className="films-list">
        {movies.map((film) => {
          return (
            <li className="films-element" key={film.id}>
              <Movie
                title={film.title}
                image={film.image}
                onClick={() => {
                  handleClick(film);
                }}
              ></Movie>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
