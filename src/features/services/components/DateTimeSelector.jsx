import FormField from '../../../components/auth/FormField'

export default function DateTimeSelector({ date, timeSlot, minDate, timeSlots, errors, onChange }) {
  return (
    <>
      <FormField
        name="date"
        label="Preferred date"
        type="date"
        min={minDate}
        value={date}
        onChange={onChange}
        error={errors.date}
      />
      <FormField
        as="select"
        name="timeSlot"
        label="Available time slot"
        value={timeSlot}
        onChange={onChange}
        error={errors.timeSlot}
        options={timeSlots.map((slot) => ({ value: slot, label: slot }))}
        disabled={timeSlots.length === 0}
      />
    </>
  )
}
