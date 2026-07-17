import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, MapPin, DollarSign, Calendar } from "lucide-react";
import { fetchPositions, hasAppliedToPosition } from "../../data/store";
import { Position } from "../../types";
import { useAuth } from "../../context/AuthContext";

const LEVEL_STYLES: Record<string, string> = {
  Entry: "bg-blue-50 text-blue-600",
  Junior: "bg-emerald-50 text-emerald-600",
  Mid: "bg-amber-50 text-amber-600",
  Senior: "bg-purple-50 text-purple-600",
};

export default function OpenPositions() {
  const [positions, setPositions] = useState<Position[]>([]);
  const [applied, setApplied] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const { user } = useAuth();
  const navigate = useNavigate();


  useEffect(() => {
    async function loadPositions() {
      try {
        const data = await fetchPositions();

        console.log("Positions from API:", data);

        if (!Array.isArray(data)) {
          setPositions([]);
          setLoading(false);
          return;
        }

        setPositions(data);


        if (user && data.length > 0) {
          const results = await Promise.all(
            data.map((position) =>
              hasAppliedToPosition(user.uid, position.id)
            )
          );


          const appliedPositions = data
            .filter((_, index) => results[index])
            .map((position) => position.id);


          setApplied(new Set(appliedPositions));
        }


      } catch (error) {
        console.error("Failed to load positions:", error);
        setPositions([]);
      } finally {
        setLoading(false);
      }
    }


    loadPositions();

  }, [user]);


  const filteredPositions = positions.filter((position) =>
    position.title
      .toLowerCase()
      .includes(search.toLowerCase())
  );


  return (
    <div className="space-y-5">

      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">
          Open Positions
        </h1>

        <p className="text-sm text-gray-500">
          {positions.length} roles available
        </p>
      </div>


      <div className="relative max-w-md">

        <Search
          size={16}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          value={search}
          onChange={(e)=>setSearch(e.target.value)}
          placeholder="Search positions..."
          className="w-full rounded-full border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm shadow-sm"
        />

      </div>



      {
        loading ? (

          <div className="flex h-48 items-center justify-center">

            <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-600 border-t-transparent"/>

          </div>


        ) : filteredPositions.length === 0 ? (

          <div className="rounded-xl bg-white p-6 text-center text-gray-500">
            No positions available.
          </div>


        ) : (


          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">


            {
              filteredPositions.map((position)=>{


                const isApplied = applied.has(position.id);


                return (

                  <div
                    key={position.id}
                    className="flex flex-col rounded-2xl bg-white p-5 shadow-sm"
                  >


                    <div className="mb-2 flex items-start justify-between gap-2">

                      <h3 className="text-base font-bold text-gray-900">
                        {position.title}
                      </h3>


                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                          LEVEL_STYLES[position.level] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {position.level}
                      </span>

                    </div>



                    <p className="mb-4 text-sm text-gray-500">
                      {position.description}
                    </p>



                    <div className="mb-4 space-y-2 text-xs text-gray-500">


                      <div className="flex items-center gap-2">
                        <MapPin size={13}/>
                        {position.department} · {position.location}
                      </div>


                      <div className="flex items-center gap-2">
                        <DollarSign size={13}/>
                        ${position.salaryMin.toLocaleString()}
                        -
                        ${position.salaryMax.toLocaleString()}
                      </div>


                      <div className="flex items-center gap-2">
                        <Calendar size={13}/>
                        Posted {position.postedOn}
                      </div>


                    </div>



                    <button

                      disabled={isApplied}

                      onClick={() =>
                        navigate(`/apply/${position.id}`)
                      }

                      className={`mt-auto w-full rounded-full py-2.5 text-sm font-bold ${
                        isApplied
                        ?
                        "bg-gray-100 text-gray-400 cursor-not-allowed"
                        :
                        "bg-brand-600 text-white hover:bg-brand-700"
                      }`}

                    >

                      {
                        isApplied
                        ?
                        "Already Applied"
                        :
                        "Apply Now"
                      }

                    </button>


                  </div>

                );

              })
            }


          </div>

        )

      }


    </div>
  );
}