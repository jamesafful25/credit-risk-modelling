
function SummaryCard({ title, value, description, valueClass }) {

    return (

        <div className="summary-card">

            <p>{title}</p>

            <h2 className={valueClass || ''}>
                {value}
            </h2>

            <small>{description}</small>

        </div>

    )

}


export default SummaryCard
