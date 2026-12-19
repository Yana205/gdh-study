// Code from the 9/12 lesson (Emil): inheritance, abstract classes and interfaces (ITopping, IDamageable).
Pizza emilsFavorite = new Pizza("Emil");
Pizza limesFavorite = new Pizza("Lime");
PizzaTopping bacon = new MeatPizzaTopping("Bacon", 10.0f);

PizzaTopping mushrooms = new PizzaTopping("Mushrooms", 5.0f);

ITopping extraManiacCost = new PizzaModifier("Extra Maniac Cost", 10.0f);

List<PizzaTopping> Toppings = new();

Pizza xyz = new("Emil");

mushrooms.BakeIntoPizza(emilsFavorite);

Console.WriteLine(emilsFavorite.GetPizzaStatus());

emilsFavorite.Cook();

Console.WriteLine(emilsFavorite.GetPizzaStatus());

bacon.BakeIntoPizza(emilsFavorite);

extraManiacCost.BakeIntoPizza(emilsFavorite);

Console.WriteLine(emilsFavorite.GetPizzaStatus());
//limesFavorite.CopyToppings(emilsFavorite);
//limesFavorite.AddTopping(new PizzaTopping("Onions", 5.0f));

//Console.WriteLine(emilsFavorite.GetCookNameAndToppingsCount() + " costs: " + emilsFavorite.GetTotalPrice());
//Console.WriteLine(limesFavorite.GetCookNameAndToppingsCount() + " costs: " + limesFavorite.GetTotalPrice());

public interface IDamageable
{
    void TakeDamage(int damage);
}

public abstract class Enemy : IDamageable
{
    private int health;
    
    public void TakeDamage(int damage)
    {
        health -= damage;
    }
}

public abstract class Trap : IDamageable
{
    public void TakeDamage(int damage)
    {
        DestroySelf();
    }
    
    protected abstract void DestroySelf();
}


public class SpikeTrap : Trap
{
    protected override void DestroySelf()
    {
        
    }
}

public abstract class ComplexSpikeTrap : SpikeTrap
{
}


public interface ITopping
{
    void BakeIntoPizza(Pizza pizza);
}

public class PizzaModifier : ITopping
{
    public float Price { get; private set; }

    public PizzaModifier(string name, float f) {
        Price = f;
    }

    public void BakeIntoPizza(Pizza pizza)
    {
        pizza.ChangePrice(Price + pizza.PizzaPrice);
    }
}


public class PizzaTopping
{
    private string _name;
    public float Price
    {
        get;
        private set;
    }

    protected void SetPrice(float price)
    {
        Price = price;
    }
    
    public PizzaTopping(string name, float price)
    {
        _name = name;
        Price = price;
    }
    
    public virtual void BakeIntoPizza(Pizza pizza)
    {
        pizza.AddTopping(this);
    }
}

public class MeatPizzaTopping : PizzaTopping, ITopping
{
    public MeatPizzaTopping(string name, float price) : base(name, price)
    {
        SetPrice(Price + 5f);
    }
    
    public override void BakeIntoPizza(Pizza pizza)
    {
        base.BakeIntoPizza(pizza);
        pizza.IsCooked = false;
    }
}

public class Pizza
{
    private string _cookName;
    private float price;
    private List<PizzaTopping> Toppings = new List<PizzaTopping>();

    private bool isCooked = false;
    
    public float PizzaPrice => price;

    public bool IsCooked { set => isCooked = value;}

    public Pizza(string cooksName)
    {
        _cookName = cooksName;
    }
    
    public Pizza(string cooksName, List<PizzaTopping> toppings)
    {
        _cookName = cooksName;
        Toppings = toppings;
    }
    
    public void ReplaceTopping(List<PizzaTopping> topping)
    {
        Toppings = new List<PizzaTopping>();
        foreach (PizzaTopping pizzaTopping in topping)
        {
            Toppings.Add(pizzaTopping);
        }
    }
    
    public void CopyToppings(Pizza source)
    {
        Toppings = new List<PizzaTopping>();
        foreach (PizzaTopping pizzaTopping in source.Toppings)
        {
            Toppings.Add(pizzaTopping);
        }
    }
    

    public void AddTopping(PizzaTopping topping)
    {
        Toppings.Add(topping);
    }

    public string GetCookName()
    {
        return _cookName;
    }
    
    public string GetCookNameAndToppingsCount()
    {
        return _cookName + " " + Toppings.Count;
    }
    
    public void Cook()
    {
        isCooked = true;
    }
    
    public string GetPizzaStatus()
    {
        return "is cooked? " + isCooked;
    }
    
    public void ChangePrice(float value)
    {
        price = value;
    }
    
    public float GetTotalPrice()
    {
        float totalPrice = price;

        foreach (PizzaTopping pizzaTopping in Toppings)
        {
            totalPrice += pizzaTopping.Price;
        }
        
        return totalPrice;
    }
}


/*
{
    public List<string> Toppings;
    private float _price;
    
    public Pizza()
    {
        Toppings = new List<string>();
    }
    
    public Pizza(List<string> toppings)
    {
        Toppings = toppings;
    }
}*/
