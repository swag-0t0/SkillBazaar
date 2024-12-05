import React from "react";
import "./Message.scss";
import { Link } from "react-router-dom";

const Message = () => {
  return (
    <div className="message">
      <div className="container">
        <span className="breadcrumbs">
          <Link to="/messages">MESSAGE</Link> &#8250; MOSABBIR &#8250;
        </span>
        <div className="messages">
          <div className="item">
            <img src="../img/person.jpg" alt="" />
            <p>
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Sint vero
              officiis exercitationem iusto odit quo aperiam natus explicabo ad,
              debitis deleniti nisi quae voluptas dicta maiores nam, accusantium
              autem voluptate!
            </p>
          </div>
          <div className="item owner">
            <img src="../img/person.jpg" alt="" />
            <p>
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Sint vero
              officiis exercitationem iusto odit quo aperiam natus explicabo ad,
              debitis deleniti nisi quae voluptas dicta maiores nam, accusantium
              autem voluptate!
            </p>
          </div>
          <div className="item">
            <img src="../img/person.jpg" alt="" />
            <p>
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Sint vero
              officiis exercitationem iusto odit quo aperiam natus explicabo ad,
              debitis deleniti nisi quae voluptas dicta maiores nam, accusantium
              autem voluptate!
            </p>
          </div>
          <div className="item owner">
            <img src="../img/person.jpg" alt="" />
            <p>
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Sint vero
              officiis exercitationem iusto odit quo aperiam natus explicabo ad,
              debitis deleniti nisi quae voluptas dicta maiores nam, accusantium
              autem voluptate!
            </p>
          </div>
          <div className="item">
            <img src="../img/person.jpg" alt="" />
            <p>
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Sint vero
              officiis exercitationem iusto odit quo aperiam natus explicabo ad,
              debitis deleniti nisi quae voluptas dicta maiores nam, accusantium
              autem voluptate!
            </p>
          </div>
          <div className="item owner">
            <img src="../img/person.jpg" alt="" />
            <p>
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Sint vero
              officiis exercitationem iusto odit quo aperiam natus explicabo ad,
              debitis deleniti nisi quae voluptas dicta maiores nam, accusantium
              autem voluptate!
            </p>
          </div>
        </div>

        <div className="write">
          <textarea
            name=""
            placeholder="write something"
            id=""
            cols={30}
            rows={10}
          ></textarea>

          <img
            src="../img/send.png"
            alt="Send"
            className="send-icon"
            onClick={() => console.log("Message sent")}
          />
        </div>
      </div>
    </div>
  );
};

export default Message;
