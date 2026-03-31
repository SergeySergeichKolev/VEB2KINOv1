import { useState } from "react";
import { IMovie } from "@/Data/interfaces";
import "../Styles/Popup.css";
import { useEffect } from "react";
import { supabase } from "../supabase.ts";

interface PopupProps {
  film: IMovie | null;
  onClose: () => void;
}

export default function Popup({ film, onClose }: PopupProps) {
  const [popupStep, setPopupStep] = useState(1);
  //все расписания
  const [dateTime, setDateTime] = useState([]);
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  //день время фильма локально в проекте что выбрал заказчик
  const [filmDate, setFilmDate] = useState<{ date: string; time: string }>([]);
  //то что выбрал человек на сайте
  const [selectedSeats, setSelectedSeats] = useState<object[]>([]);

  //временное хранилище данных

  const userOrder = {
    film: film?.title,
    day: filmDate.date,
    time: filmDate.time,
    price: film?.price,
    row: 5,
    column: 5,
    phone: phone,
    name: name,
  };

  // 2 попап выбор места

  const seatsPlan = [
    [false, false, false, false, false],
    [false, false, false, false, false],
    [false, false, false, false, false],
    [false, false, false, false, false],
    [false, false, false, false, false],
  ];

  //возможно убрать
  function chooseSeat(row: number, seat: number, isFree: boolean) {
    const chosenSeat = {
      row: row,
      seat: seat,
      isFree: isFree,
    };

    //пошаманить
    setSelectedSeats((prev) => [...prev, chosenSeat]);
    console.log(selectedSeats);
  }

  function toggleSeat(row: number, seat: number) {
    setSelectedSeats((prev) => {
      const nashel = prev.find((s) => s.row == row && s.seat == seat);

      //убрать занятое место
      if (nashel) {
        return prev.filter((s) => !(s.row == row && s.seat == seat));
      }
      //добавить место
      else {
        return [...prev, { row, seat }];
      }
    });
  }

  //

  useEffect(() => {
    async function loadSchedule() {
      const { data } = await supabase
        .from("KINO-schedule")
        .select("date, time")
        .eq("filmId", film?.id);
      setDateTime(data);
      console.log(data);
    }
    loadSchedule();
  }, []);

  function nextStep() {
    setPopupStep((prev) => prev + 1);
  }

  function prevStep() {
    setPopupStep((prev) => prev - 1);
  }

  async function sendOrder() {
    await supabase.from("KINO_orders").insert(userOrder);
  }

  let content = <div></div>;

  if (popupStep === 1) {
    content = (
      <div>
        <div className="movie-info__stats">
          <p className="movie-info__rate">{film?.rating}</p>
          <p className="movie-info__author">{film?.producer}</p>
          <p className="movie-info__genre">{film?.genre}</p>
        </div>
        <div className="movie-info__content">
          <h1 className="movie-info__title">{film?.title}</h1>
          <p className="movie-info__text">{film?.shortDescription}</p>
        </div>

        <div className="film-shedule">
          {dateTime.map((dt) => (
            <button onClick={() => setFilmDate(dt)} className="raspBlock">
              <p className="raspDate">{dt.date}</p>
              <p className="raspTime">{dt.time}</p>
            </button>
          ))}
        </div>

        <button className="popup-next" onClick={nextStep}>
          Далее
        </button>
      </div>
    );
  } else if (popupStep === 2) {
    content = (
      <div>
        <button className="popup-back" onClick={prevStep}>
          назад
        </button>
        <p>Этап 2</p>

        <div className="screen"></div>
        {/* mesto - true false */}
        {seatsPlan.map((row, rowIndex) => (
          <ul>
            {row.map((mesto, mestoIndex) => (
              <button onClick={() => toggleSeat(rowIndex, mestoIndex)}></button>
            ))}
          </ul>
        ))}

        <button className="popup-next" onClick={nextStep}>
          Далее
        </button>
      </div>
    );
  } else if (popupStep === 3) {
    content = (
      <div>
        <button className="popup-back" onClick={prevStep}>
          назад
        </button>

        <p>Этап 3</p>

        {/* отображаем список билетов */}
        <ul className="tickets">
          {selectedSeats.map((seat, index) => (
            <li className="ticket">
              <p className="ticket__title">{film.title}</p>
              <p className="ticket__date">
                {filmDate.date} {filmDate.time}
              </p>
              <p className="ticket__seat">
                {seat.row} {seat.seat}
              </p>
              <p className="ticket__price">{film.price}</p>
            </li>
          ))}
        </ul>

        <button className="popup-next" onClick={nextStep}>
          Далее
        </button>
      </div>
    );
  } else if (popupStep === 4) {
    content = (
      <div>
        <button className="popup-back" onClick={prevStep}>
          назад
        </button>

        <input
          className="inputPhone"
          onChange={(event) => setPhone(event.target.value)}
          placeholder="+79167973282"
        ></input>
        <input
          className="inputName"
          onChange={(event) => setName(event.target.value)}
          placeholder="Sergey"
        ></input>

        <button className="popup-next" onClick={nextStep}>
          Далее
        </button>
      </div>
    );
  } else if (popupStep === 5) {
    content = (
      <div>
        <button className="popup-back" onClick={prevStep}>
          назад
        </button>
        <p className="order-itog">Итоговый заказ</p>

        <p className="order-film">Фильм: {film?.title}</p>
        <p className="order-date">Дата фильма {filmDate.date}</p>
        <p className="order-time">Время {filmDate.time}</p>
        <p>
          {selectedSeats.map((seat) => (
            <div className="order-place" key={seat.id}>
              <p className="order-row">Ряд {seat.row}</p>
              <p className="order-seat">Место{seat.seat}</p>
            </div>
          ))}
        </p>
        <p className="order-phone">Контактный номер {phone}</p>
        <p className="order-name">Имя заказчика {name}</p>

        <p className="order-itogo">Итого к оплате {film?.price} </p>

        <button className="order-zakaz" onClick={sendOrder}>
          Сделать заказ
        </button>
      </div>
    );
  } else {
    content = <div>БАГ</div>;
  }

  return (
    <div className="popup">
      {content}
      <button onClick={onClose} className="popup-close">
        x
      </button>
    </div>
  );
}
