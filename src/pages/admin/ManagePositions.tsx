import React, { useEffect, useState } from "react";
import { MapPin, DollarSign, Calendar } from "lucide-react";
import { fetchPositions } from "../../data/store";
import { Position } from "../../types";

export default function ManagePositions(){

  const [positions,setPositions] =
    useState<Position[]>([]);

  const [loading,setLoading] =
    useState(true);



  useEffect(()=>{

    async function load(){

      try{

        const data =
          await fetchPositions();

        setPositions(data);

      }
      catch(err){

        console.error(
          "Failed loading positions",
          err
        );

      }
      finally{

        setLoading(false);

      }

    }


    load();

  },[]);



  if(loading){

    return(
      <div className="flex h-48 items-center justify-center">

        <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-600 border-t-transparent"/>

      </div>
    )

  }



  return (

    <div className="space-y-5">


      <div>

        <h1 className="text-2xl font-extrabold text-gray-900">
          Manage Positions
        </h1>

        <p className="text-sm text-gray-500">
          {positions.length} positions created
        </p>

      </div>




      {
        positions.length === 0 ? (

          <div className="rounded-xl bg-white p-6 text-center text-gray-500">

            No positions created yet.

          </div>

        )

        :

        (

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">


          {
            positions.map((position)=>(

              <div
                key={position.id}
                className="rounded-2xl bg-white p-5 shadow-sm"
              >


                <div className="flex justify-between">

                  <h3 className="font-bold text-gray-900">
                    {position.title}
                  </h3>


                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-600">

                    {position.level}

                  </span>


                </div>



                <p className="mt-3 text-sm text-gray-500">
                  {position.description}
                </p>



                <div className="mt-4 space-y-2 text-xs text-gray-500">


                  <div className="flex gap-2 items-center">
                    <MapPin size={14}/>
                    {position.department} · {position.location}
                  </div>


                  <div className="flex gap-2 items-center">

                    <DollarSign size={14}/>

                    ₹{position.salaryMin} -
                    ₹{position.salaryMax} LPA

                  </div>


                  <div className="flex gap-2 items-center">

                    <Calendar size={14}/>

                    {new Date(
                      position.postedOn
                    ).toLocaleDateString()}

                  </div>


                </div>



              </div>

            ))
          }


          </div>

        )
      }


    </div>

  );

}