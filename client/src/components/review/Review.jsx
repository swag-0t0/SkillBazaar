import React from 'react'
import "./Review.scss"

const Review = () => {
  return (
    <div className="review">
    <h2>REviews</h2>

    <div className="review">
      <div className="user">
        <img src="../img/person.jpg" alt="" />
        <div className="info">
          <span>Swagoto</span>
          <div className="country">
            <span>Bangladesh</span>
            <img src="../img/flag.png" alt="" />
          </div>
        </div>
      </div>
      <div className="stars">
        <span>&#9733;</span>
        <span>&#9733;</span>
        <span>&#9733;</span>
        <span>&#9733;</span>
        <span>&#9733;</span>
        <span>5</span>
      </div>
      <p>
        Lorem ipsum dolor sit amet consectetur adipisicing elit. Unde,
        nobis? Libero perferendis maiores, adipisci impedit numquam
        sint, qui voluptates optio quos explicabo deserunt quis ex
        laborum esse quasi harum sapiente? Lorem ipsum dolor sit amet
        consectetur adipisicing elit. Unde, nobis? Libero perferendis
        maiores, adipisci impedit numquam sint, qui voluptates optio
        quos explicabo deserunt quis ex laborum esse quasi harum
        sapiente?
      </p>
      <div className="helpful">
        <span>Helpful?</span>
        <span>&#128077;</span>
        <span>yes</span>
        <span>&#128078;</span>
        <span>No</span>
      </div>
    </div>
    <hr />
  </div>
  )
}

export default Review