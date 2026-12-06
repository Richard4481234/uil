/*
 * UIL Computer Science 2025
 * State Packet Solution
 */

import java.io.*;
import static java.lang.System.*;
import java.lang.*;
import java.util.*;
import java.math.*;
import java.text.*;
public class Liza {
	
	TreeMap<Double, ArrayList<String>> menu;
	
	public void run() throws Exception{
		Scanner file = new Scanner(new File("liza.dat"));
		menu = new TreeMap<Double, ArrayList<String>>();
		fill();
		int times = file.nextInt(), num = 0;
		file.nextLine();
		//FileWriter myWriter = new FileWriter("liza_judge2.out");
		while(times-- > 0) {
			double b = file.nextDouble();
			Double s = (menu.floorKey(b));
			if(s == null)
				System.out.print("Nothing\n");
			else {
				ArrayList<String> a = menu.get(s);
				Collections.sort(a);
				System.out.print(a.toString().replaceAll("[\\[\\]]","")+"\n");
			}
		}
//		myWriter.flush();
//		myWriter.close();
	}
	
	public static void main(String[]args)throws Exception{
		new Liza().run();
	}
	
	public double handle(double b) {
		double g = b * 100;
		return Math.round(g) / 100.0;
	}
	
	public void fill() {
			HashSet<String> dupes = new HashSet<String>();
			TreeMap<String,Double> base = new TreeMap<String,Double>(), 
					   flavors = new TreeMap<String,Double>(), 
					   toppings = new TreeMap<String,Double>();
			base.put("Small Yogurt Cup", 3.00);
			base.put("Medium Yogurt Cup", 5.00);
			base.put("Large Yogurt Cup", 7.00);
			base.put("Small Concrete", 4.00);
			base.put("Large Concrete", 6.00);
			base.put("Shake", 5.50);
			flavors.put("Vanilla", 0.00);
			flavors.put("Chocolate", 0.25);
			flavors.put("Strawberry", 0.35);
			flavors.put("Cake Batter", 1.00);
			flavors.put("Brownie Batter", 1.25);
			flavors.put("Banana", 0.70);
			toppings.put("Cheesecake Bites", 2.50);
			toppings.put("Chocolate Chips", 0.50);
			toppings.put("Sprinkles", 0.10);
			toppings.put("M&Ms", 1.20);
			toppings.put("Gummy Bears", 1.00);
			toppings.put("Caramel", 0.60);
			toppings.put("Boba", 2.00);
			toppings.put("Hot Fudge", 1.40);
			for(String f:flavors.keySet()) {
			String name = f+" ";
			double cost = flavors.get(f);
			cost = handle(cost);
			for(String b:base.keySet()) {
				name = f + " " + b + " ";
				if(!dupes.add(name))continue;
				cost = base.get(b) + flavors.get(f);
				cost = handle(cost);
				if(b.contains("Concrete")) {
					for(String t:toppings.keySet()) {
						name = f + " " + b + " " + "with " + t;
						cost = base.get(b) + flavors.get(f) + toppings.get(t) / 2;
						cost = handle(cost);
						if(name.trim().equals("Chocolate Small Concrete with Caramel")) {
							//System.out.println(cost);
							//System.out.println(toppings.get(t));
							//System.out.println(base.get(b) + flavors.get(f));
						}
						if(!dupes.add(name))continue;
						if(menu.containsKey(cost)) 
							menu.get(cost).add(name.trim());
						else {
							ArrayList<String> a = new ArrayList<String>();
							a.add(name.trim());
							menu.put(cost, a);
						}
					}
				}
				else if(b.contains("Yogurt Cup")) {
					if(menu.containsKey(cost))
						menu.get(cost).add(name.trim());
					else {
						ArrayList<String> a = new ArrayList<String>();
						a.add(name.trim());
						menu.put(cost, a);
					}
					for(String t:toppings.keySet()) {
						name = f + " " + b + " " + "with " + t;
						if(!dupes.add(name))continue;
						cost = toppings.get(t) + flavors.get(f) + base.get(b);
						cost = handle(cost);
						if(menu.containsKey(cost))
							menu.get(cost).add(name.trim());
						else {
							ArrayList<String> a = new ArrayList<String>();
							a.add(name.trim());
							menu.put(cost, a);
						}
						for(String tt:toppings.keySet()) {
							if(name.contains(tt))continue;
							String[] ord = new String[] {t, tt};
							Arrays.sort(ord);
							name = f + " " + b + " " + "with " + ord[0] + " and " + ord[1];
							if(!dupes.add(name))continue;
							cost = toppings.get(t) + flavors.get(f) + base.get(b) + toppings.get(tt);
							cost = handle(cost);
							if(name.trim().equals("Chocolate Small Yogurt Cup with M&Ms and Sprinkles")) {
								//System.out.println(cost);
								//System.out.println(toppings.get(t));
								//System.out.println(base.get(b) + flavors.get(f));
							}
							if(menu.containsKey(cost))
								menu.get(cost).add(name.trim());
							else {
								ArrayList<String> a = new ArrayList<String>();
								a.add(name.trim());
								menu.put(cost, a);
							}
							for(String ttt:toppings.keySet()) {
								if(name.contains(ttt))continue;
								ord = new String[] {t, tt, ttt};
								Arrays.sort(ord);
								name = f + " " + b + " " + "with " + ord[0] + " and " + ord[1] + " and " + ord[2];
								if(!dupes.add(name))continue;
								cost = toppings.get(t) + flavors.get(f) + base.get(b) + toppings.get(tt) + toppings.get(ttt);
								cost = handle(cost);
								if(menu.containsKey(cost))
									menu.get(cost).add(name.trim());
								else {
									ArrayList<String> a = new ArrayList<String>();
									a.add(name.trim());
									menu.put(cost, a);
								}
							}
						}
					}
				}
				else {
					if(menu.containsKey(cost))
						menu.get(cost).add(name.trim());
					else {
						ArrayList<String> a = new ArrayList<String>();
						a.add(name.trim());
						menu.put(cost, a);
					}
				}
			}
		}
	}
}

