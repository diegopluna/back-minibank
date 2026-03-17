export abstract class ValueObject<Props> {
  protected props: Props

  protected constructor(props: Props) {
    this.props = props
  }

  public equals(o: ValueObject<unknown>) {
    if (o === null || o === undefined) {
      return false
    }

    if (o.props === undefined) {
      return false
    }

    return JSON.stringify(this.props) === JSON.stringify(o.props)
  }
}
