import { useEffect, useState } from "react";
//import { renderMatches } from "react-router-dom";

export default function Test(){
const[age,setAge]=useState(0);
const Ageincrémenter=()=>{
    setAge(age+1)
};

useEffect(()=> {
    document.title=`this age is ${age}`;
    console.log("the age is",{age})
},[age]);

return (
<>
<p>hello</p>
<p>la valeur d'age est {age}</p>
<button onClick={Ageincrémenter}>age cliquer</button>

</>


);
};
